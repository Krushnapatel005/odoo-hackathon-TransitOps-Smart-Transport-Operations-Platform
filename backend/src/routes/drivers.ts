import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

const CreateDriverSchema = z.object({
    name: z.string().min(2),
    licenseNo: z.string().min(4),
    vehicleCategory: z.enum(['Truck', 'Mini Van', 'Van']),
    expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    contact: z.string().min(5),
    avatarHue: z.number().min(0).max(360).default(210),
});

// GET /drivers
router.get('/', authenticate, async (req, res) => {
    const { search } = req.query;
    const drivers = await prisma.driver.findMany({
        where: search
            ? {
                  OR: [
                      { name: { contains: String(search) } },
                      { licenseNo: { contains: String(search) } },
                  ],
              }
            : undefined,
        orderBy: { createdAt: 'desc' },
    });
    res.json(drivers);
});

// GET /drivers/:id
router.get('/:id', authenticate, async (req, res) => {
    const driver = await prisma.driver.findUnique({
        where: { id: req.params.id },
        include: { trips: { orderBy: { createdAt: 'desc' }, take: 10 } },
    });
    if (!driver) { res.status(404).json({ error: 'Driver not found' }); return; }
    res.json(driver);
});

// POST /drivers — Fleet Manager or Safety Officer
router.post('/', authenticate, requireRole('Fleet Manager', 'Safety Officer'), async (req, res) => {
    const parsed = CreateDriverSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }
    const existing = await prisma.driver.findUnique({ where: { licenseNo: parsed.data.licenseNo } });
    if (existing) { res.status(409).json({ error: 'License number already registered' }); return; }
    const driver = await prisma.driver.create({
        data: { ...parsed.data, status: 'off_duty', safetyRating: 4.0, tripCompletionRate: 0 },
    });
    res.status(201).json(driver);
});

// PATCH /drivers/:id/suspend — Safety Officer can suspend
router.patch('/:id/suspend', authenticate, requireRole('Fleet Manager', 'Safety Officer'), async (req, res) => {
    const driver = await prisma.driver.findUnique({ where: { id: req.params.id } });
    if (!driver) { res.status(404).json({ error: 'Driver not found' }); return; }
    if (driver.status === 'on_trip') {
        res.status(422).json({ error: 'Cannot suspend a driver who is currently on a trip' });
        return;
    }
    const updated = await prisma.driver.update({ where: { id: req.params.id }, data: { status: 'suspended' } });
    res.json(updated);
});

// PATCH /drivers/:id/reinstate
router.patch('/:id/reinstate', authenticate, requireRole('Fleet Manager', 'Safety Officer'), async (req, res) => {
    const driver = await prisma.driver.findUnique({ where: { id: req.params.id } });
    if (!driver) { res.status(404).json({ error: 'Driver not found' }); return; }
    if (driver.status !== 'suspended') {
        res.status(422).json({ error: 'Driver is not suspended' });
        return;
    }
    const updated = await prisma.driver.update({ where: { id: req.params.id }, data: { status: 'off_duty' } });
    res.json(updated);
});

// DELETE /drivers/:id
router.delete('/:id', authenticate, requireRole('Fleet Manager'), async (req, res) => {
    const driver = await prisma.driver.findUnique({ where: { id: req.params.id } });
    if (!driver) { res.status(404).json({ error: 'Driver not found' }); return; }
    if (driver.status === 'on_trip') {
        res.status(422).json({ error: 'Cannot delete a driver who is currently on a trip' });
        return;
    }
    await prisma.driver.delete({ where: { id: req.params.id } });
    res.status(204).send();
});

export { router as driversRouter };
