import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

const CreateLogSchema = z.object({
    vehicleId: z.string(),
    serviceType: z.string().min(2),
    cost: z.number().min(0),
    logDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    technician: z.string().min(2),
    status: z.enum(['scheduled', 'in_progress', 'completed']).default('scheduled'),
});

// GET /maintenance
router.get('/', authenticate, async (_req, res) => {
    const logs = await prisma.maintenanceLog.findMany({
        include: { vehicle: { select: { regNo: true, name: true } } },
        orderBy: { createdAt: 'desc' },
    });
    res.json(logs);
});

// POST /maintenance — Fleet Manager, Safety Officer
router.post('/', authenticate, requireRole('Fleet Manager', 'Safety Officer'), async (req, res) => {
    const parsed = CreateLogSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }
    const vehicle = await prisma.vehicle.findUnique({ where: { id: parsed.data.vehicleId } });
    if (!vehicle) { res.status(404).json({ error: 'Vehicle not found' }); return; }

    const ops: Parameters<typeof prisma.$transaction>[0] = [
        prisma.maintenanceLog.create({ data: parsed.data }),
    ];
    // If status is in_progress, auto-set vehicle to in_shop
    if (parsed.data.status === 'in_progress') {
        ops.push(prisma.vehicle.update({ where: { id: parsed.data.vehicleId }, data: { status: 'in_shop' } }));
    }
    const [log] = await prisma.$transaction(ops);
    res.status(201).json(log);
});

// PATCH /maintenance/:id/status
router.patch('/:id/status', authenticate, requireRole('Fleet Manager', 'Safety Officer'), async (req, res) => {
    const { status } = z.object({ status: z.enum(['scheduled', 'in_progress', 'completed']) }).parse(req.body);
    const log = await prisma.maintenanceLog.findUnique({ where: { id: req.params.id } });
    if (!log) { res.status(404).json({ error: 'Maintenance log not found' }); return; }

    const ops: Parameters<typeof prisma.$transaction>[0] = [
        prisma.maintenanceLog.update({ where: { id: req.params.id }, data: { status } }),
    ];
    // Completing a maintenance log releases the vehicle back to available
    if (status === 'completed') {
        const vehicle = await prisma.vehicle.findUnique({ where: { id: log.vehicleId } });
        if (vehicle?.status === 'in_shop') {
            ops.push(prisma.vehicle.update({ where: { id: log.vehicleId }, data: { status: 'available' } }));
        }
    }
    // Starting work sets vehicle in_shop
    if (status === 'in_progress') {
        ops.push(prisma.vehicle.update({ where: { id: log.vehicleId }, data: { status: 'in_shop' } }));
    }
    await prisma.$transaction(ops);
    res.json({ message: `Maintenance log updated to '${status}'` });
});

export { router as maintenanceRouter };
