import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

const CreateTripSchema = z.object({
    source: z.string().min(2),
    destination: z.string().min(2),
    vehicleId: z.string(),
    driverId: z.string(),
    cargoWeight: z.number().positive(),
    distance: z.number().min(0).default(0),
});

// GET /trips
router.get('/', authenticate, async (req, res) => {
    const { status } = req.query;
    const trips = await prisma.trip.findMany({
        where: status ? { status: String(status) } : undefined,
        include: { vehicle: true, driver: true },
        orderBy: { createdAt: 'desc' },
    });
    res.json(trips);
});

// GET /trips/:id
router.get('/:id', authenticate, async (req, res) => {
    const trip = await prisma.trip.findUnique({
        where: { id: req.params.id },
        include: { vehicle: true, driver: true },
    });
    if (!trip) { res.status(404).json({ error: 'Trip not found' }); return; }
    res.json(trip);
});

// POST /trips — create as draft
router.post('/', authenticate, requireRole('Fleet Manager', 'Dispatcher'), async (req, res) => {
    const parsed = CreateTripSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }

    // Validate vehicle and driver exist
    const [vehicle, driver] = await Promise.all([
        prisma.vehicle.findUnique({ where: { id: parsed.data.vehicleId } }),
        prisma.driver.findUnique({ where: { id: parsed.data.driverId } }),
    ]);
    if (!vehicle) { res.status(404).json({ error: 'Vehicle not found' }); return; }
    if (!driver) { res.status(404).json({ error: 'Driver not found' }); return; }

    // Business rule: vehicle must be available
    if (vehicle.status !== 'available') {
        res.status(422).json({ error: `Vehicle is not available (current status: ${vehicle.status})` });
        return;
    }
    // Business rule: driver must not be suspended or on a trip
    if (driver.status === 'suspended') {
        res.status(422).json({ error: 'Cannot assign a suspended driver' });
        return;
    }
    if (driver.status === 'on_trip') {
        res.status(422).json({ error: 'Driver is already on a trip' });
        return;
    }
    // Business rule: validate cargo capacity
    if (parsed.data.cargoWeight > vehicle.capacity) {
        res.status(422).json({
            error: `Cargo weight ${parsed.data.cargoWeight}kg exceeds vehicle capacity ${vehicle.capacity}kg`,
        });
        return;
    }
    // Source != Destination
    if (parsed.data.source === parsed.data.destination) {
        res.status(422).json({ error: 'Source and destination must be different' });
        return;
    }

    const tripCount = await prisma.trip.count();
    const ref = `TRP-${9001 + tripCount}`;

    const trip = await prisma.trip.create({
        data: { ...parsed.data, ref, status: 'draft' },
        include: { vehicle: true, driver: true },
    });
    res.status(201).json(trip);
});

// PATCH /trips/:id/dispatch — draft → dispatched (transactional)
router.patch('/:id/dispatch', authenticate, requireRole('Fleet Manager', 'Dispatcher'), async (req, res) => {
    const trip = await prisma.trip.findUnique({ where: { id: req.params.id }, include: { vehicle: true, driver: true } });
    if (!trip) { res.status(404).json({ error: 'Trip not found' }); return; }
    if (trip.status !== 'draft') {
        res.status(422).json({ error: `Trip is in '${trip.status}' status, cannot dispatch` });
        return;
    }

    const now = new Date();
    const startedAt = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });

    // Transactional update: dispatch trip + set vehicle/driver to active
    const [updatedTrip] = await prisma.$transaction([
        prisma.trip.update({
            where: { id: req.params.id },
            data: { status: 'dispatched', startedAt, eta: 'Calculating…' },
            include: { vehicle: true, driver: true },
        }),
        prisma.vehicle.update({ where: { id: trip.vehicleId }, data: { status: 'dispatched' } }),
        prisma.driver.update({ where: { id: trip.driverId }, data: { status: 'on_trip' } }),
    ]);
    res.json(updatedTrip);
});

// PATCH /trips/:id/complete — dispatched → completed (transactional)
router.patch('/:id/complete', authenticate, requireRole('Fleet Manager', 'Dispatcher'), async (req, res) => {
    const trip = await prisma.trip.findUnique({ where: { id: req.params.id } });
    if (!trip) { res.status(404).json({ error: 'Trip not found' }); return; }
    if (trip.status !== 'dispatched') {
        res.status(422).json({ error: `Trip is in '${trip.status}' status, cannot complete` });
        return;
    }

    const completedAt = new Date().toISOString();
    const [updatedTrip] = await prisma.$transaction([
        prisma.trip.update({
            where: { id: req.params.id },
            data: { status: 'completed', progress: 100, eta: 'Arrived', completedAt },
            include: { vehicle: true, driver: true },
        }),
        prisma.vehicle.update({ where: { id: trip.vehicleId }, data: { status: 'available' } }),
        prisma.driver.update({ where: { id: trip.driverId }, data: { status: 'off_duty' } }),
    ]);
    res.json(updatedTrip);
});

// PATCH /trips/:id/cancel — draft/dispatched → cancelled
router.patch('/:id/cancel', authenticate, requireRole('Fleet Manager', 'Dispatcher'), async (req, res) => {
    const trip = await prisma.trip.findUnique({ where: { id: req.params.id } });
    if (!trip) { res.status(404).json({ error: 'Trip not found' }); return; }
    if (!['draft', 'dispatched'].includes(trip.status)) {
        res.status(422).json({ error: `Trip is in '${trip.status}' status, cannot cancel` });
        return;
    }

    const ops: Parameters<typeof prisma.$transaction>[0] = [
        prisma.trip.update({
            where: { id: req.params.id },
            data: { status: 'cancelled', progress: 0, eta: 'Cancelled' },
        }),
    ];
    // If trip was dispatched, free the vehicle and driver
    if (trip.status === 'dispatched') {
        ops.push(
            prisma.vehicle.update({ where: { id: trip.vehicleId }, data: { status: 'available' } }),
            prisma.driver.update({ where: { id: trip.driverId }, data: { status: 'off_duty' } }),
        );
    }
    await prisma.$transaction(ops);
    res.json({ message: 'Trip cancelled successfully' });
});

export { router as tripsRouter };
