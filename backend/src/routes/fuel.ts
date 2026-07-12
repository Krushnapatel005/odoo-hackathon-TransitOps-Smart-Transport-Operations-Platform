import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

const FuelLogSchema = z.object({
    vehicleId: z.string(),
    liters: z.number().positive(),
    cost: z.number().positive(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    odometer: z.number().min(0).default(0),
    station: z.string().min(2),
});

const ExpenseLogSchema = z.object({
    vehicleId: z.string(),
    category: z.enum(['Toll', 'Misc']),
    description: z.string().min(2),
    cost: z.number().positive(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

// GET /fuel — fuel logs
router.get('/logs', authenticate, async (_req, res) => {
    const logs = await prisma.fuelLog.findMany({
        include: { vehicle: { select: { regNo: true, name: true } } },
        orderBy: { date: 'desc' },
    });
    res.json(logs);
});

// POST /fuel/logs — Financial Analyst or Fleet Manager
router.post('/logs', authenticate, requireRole('Fleet Manager', 'Financial Analyst'), async (req, res) => {
    const parsed = FuelLogSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }
    const vehicle = await prisma.vehicle.findUnique({ where: { id: parsed.data.vehicleId } });
    if (!vehicle) { res.status(404).json({ error: 'Vehicle not found' }); return; }
    const log = await prisma.fuelLog.create({ data: parsed.data });
    res.status(201).json(log);
});

// GET /fuel/expenses
router.get('/expenses', authenticate, async (_req, res) => {
    const logs = await prisma.expenseLog.findMany({
        include: { vehicle: { select: { regNo: true, name: true } } },
        orderBy: { date: 'desc' },
    });
    res.json(logs);
});

// POST /fuel/expenses
router.post('/expenses', authenticate, requireRole('Fleet Manager', 'Financial Analyst'), async (req, res) => {
    const parsed = ExpenseLogSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }
    const vehicle = await prisma.vehicle.findUnique({ where: { id: parsed.data.vehicleId } });
    if (!vehicle) { res.status(404).json({ error: 'Vehicle not found' }); return; }
    const log = await prisma.expenseLog.create({ data: parsed.data });
    res.status(201).json(log);
});

// GET /fuel/summary — total operational cost
router.get('/summary', authenticate, async (_req, res) => {
    const [fuelAgg, expenseAgg] = await Promise.all([
        prisma.fuelLog.aggregate({ _sum: { cost: true, liters: true } }),
        prisma.expenseLog.aggregate({ _sum: { cost: true } }),
    ]);
    const totalFuel = fuelAgg._sum.cost ?? 0;
    const totalExpenses = expenseAgg._sum.cost ?? 0;
    res.json({
        totalFuel,
        totalExpenses,
        totalOperationalCost: totalFuel + totalExpenses,
        totalLiters: fuelAgg._sum.liters ?? 0,
    });
});

export { router as fuelRouter };
