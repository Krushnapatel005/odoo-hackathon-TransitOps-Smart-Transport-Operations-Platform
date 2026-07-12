import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

// Valid status transitions (state machine)
const VALID_TRANSITIONS: Record<string, string[]> = {
    available: ['off_duty', 'in_shop', 'retired'],
    off_duty: ['available', 'in_shop'],
    in_shop: ['available'],
    retired: ['available'],
    on_trip: [],      // Cannot manually change — controlled by trip dispatch
    dispatched: [],   // Cannot manually change — controlled by trip dispatch
};

const CreateVehicleSchema = z.object({
    regNo: z.string().min(2),
    name: z.string().min(2),
    model: z.string().min(2),
    type: z.enum(['Truck', 'Mini Van', 'Van']),
    capacity: z.number().positive(),
    odometer: z.number().min(0).default(0),
    acquisitionCost: z.number().min(0).default(0),
    fuelEfficiency: z.number().min(0).default(0),
});

const UpdateStatusSchema = z.object({
    status: z.enum(['available', 'off_duty', 'in_shop', 'retired', 'on_trip', 'dispatched']),
});

// GET /vehicles — list all vehicles with optional filters
router.get('/', authenticate, async (req, res) => {
    const { type, status, search } = req.query;
    const vehicles = await prisma.vehicle.findMany({
        where: {
            ...(type && { type: String(type) }),
            ...(status && { status: String(status) }),
            ...(search && {
                OR: [
                    { regNo: { contains: String(search) } },
                    { name: { contains: String(search) } },
                ],
            }),
        },
        orderBy: { createdAt: 'desc' },
    });
    res.json(vehicles);
});

// GET /vehicles/:id
router.get('/:id', authenticate, async (req, res) => {
    const vehicle = await prisma.vehicle.findUnique({ where: { id: req.params.id } });
    if (!vehicle) { res.status(404).json({ error: 'Vehicle not found' }); return; }
    res.json(vehicle);
});

// POST /vehicles — Fleet Manager only
router.post('/', authenticate, requireRole('Fleet Manager'), async (req, res) => {
    const parsed = CreateVehicleSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }
    const existing = await prisma.vehicle.findUnique({ where: { regNo: parsed.data.regNo } });
    if (existing) { res.status(409).json({ error: 'Registration number already exists' }); return; }
    const vehicle = await prisma.vehicle.create({ data: { ...parsed.data, status: 'available' } });
    res.status(201).json(vehicle);
});

// PATCH /vehicles/:id/status — enforce state machine
router.patch('/:id/status', authenticate, requireRole('Fleet Manager', 'Safety Officer'), async (req, res) => {
    const parsed = UpdateStatusSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }
    const vehicle = await prisma.vehicle.findUnique({ where: { id: req.params.id } });
    if (!vehicle) { res.status(404).json({ error: 'Vehicle not found' }); return; }
    const allowed = VALID_TRANSITIONS[vehicle.status] ?? [];
    if (!allowed.includes(parsed.data.status)) {
        res.status(422).json({
            error: `Cannot transition from '${vehicle.status}' to '${parsed.data.status}'`,
            allowedTransitions: allowed,
        });
        return;
    }
    const updated = await prisma.vehicle.update({
        where: { id: req.params.id },
        data: { status: parsed.data.status },
    });
    res.json(updated);
});

// DELETE /vehicles/:id — Fleet Manager only, guard active trips
router.delete('/:id', authenticate, requireRole('Fleet Manager'), async (req, res) => {
    const vehicle = await prisma.vehicle.findUnique({ where: { id: req.params.id } });
    if (!vehicle) { res.status(404).json({ error: 'Vehicle not found' }); return; }
    if (['on_trip', 'dispatched'].includes(vehicle.status)) {
        res.status(422).json({ error: 'Cannot delete a vehicle that is currently active on a trip' });
        return;
    }
    await prisma.vehicle.delete({ where: { id: req.params.id } });
    res.status(204).send();
});

export { router as vehiclesRouter };
