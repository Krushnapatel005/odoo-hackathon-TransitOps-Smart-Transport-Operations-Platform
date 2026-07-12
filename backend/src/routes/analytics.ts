import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';

const router = Router();

// GET /analytics/kpis — executive dashboard metrics
router.get('/kpis', authenticate, async (_req, res) => {
    const [
        vehicles,
        drivers,
        trips,
        fuelAgg,
        expenseAgg,
        maintenanceAgg,
    ] = await Promise.all([
        prisma.vehicle.findMany({ select: { status: true, utilization: true } }),
        prisma.driver.findMany({ select: { status: true, safetyRating: true } }),
        prisma.trip.findMany({ select: { status: true } }),
        prisma.fuelLog.aggregate({ _sum: { cost: true } }),
        prisma.expenseLog.aggregate({ _sum: { cost: true } }),
        prisma.maintenanceLog.aggregate({ _sum: { cost: true } }),
    ]);

    const activeVehicles = vehicles.filter((v) => ['on_trip', 'dispatched'].includes(v.status)).length;
    const availableVehicles = vehicles.filter((v) => v.status === 'available').length;
    const inMaintenance = vehicles.filter((v) => v.status === 'in_shop').length;
    const totalActive = vehicles.filter((v) => v.status !== 'retired').length;
    const utilization = totalActive > 0 ? Math.round((activeVehicles / totalActive) * 100) : 0;

    const activeTrips = trips.filter((t) => t.status === 'dispatched').length;
    const pendingTrips = trips.filter((t) => t.status === 'draft').length;
    const completedTrips = trips.filter((t) => t.status === 'completed').length;

    const driversOnDuty = drivers.filter((d) => d.status === 'on_trip').length;
    const avgSafetyRating =
        drivers.length > 0
            ? drivers.reduce((sum, d) => sum + d.safetyRating, 0) / drivers.length
            : 0;

    const totalFuel = fuelAgg._sum.cost ?? 0;
    const totalExpenses = expenseAgg._sum.cost ?? 0;
    const totalMaintenance = maintenanceAgg._sum.cost ?? 0;

    res.json({
        fleet: { total: vehicles.length, activeVehicles, availableVehicles, inMaintenance, utilization },
        trips: { active: activeTrips, pending: pendingTrips, completed: completedTrips, total: trips.length },
        drivers: { onDuty: driversOnDuty, total: drivers.length, avgSafetyRating: Number(avgSafetyRating.toFixed(2)) },
        costs: {
            fuel: totalFuel,
            expenses: totalExpenses,
            maintenance: totalMaintenance,
            total: totalFuel + totalExpenses + totalMaintenance,
        },
    });
});

// GET /analytics/vehicle-costs — per-vehicle cost breakdown
router.get('/vehicle-costs', authenticate, async (_req, res) => {
    const vehicles = await prisma.vehicle.findMany({
        select: { id: true, regNo: true, name: true },
    });
    const costs = await Promise.all(
        vehicles.map(async (v) => {
            const [fuel, expenses, maintenance] = await Promise.all([
                prisma.fuelLog.aggregate({ where: { vehicleId: v.id }, _sum: { cost: true } }),
                prisma.expenseLog.aggregate({ where: { vehicleId: v.id }, _sum: { cost: true } }),
                prisma.maintenanceLog.aggregate({ where: { vehicleId: v.id }, _sum: { cost: true } }),
            ]);
            const total = (fuel._sum.cost ?? 0) + (expenses._sum.cost ?? 0) + (maintenance._sum.cost ?? 0);
            return { regNo: v.regNo, name: v.name, fuel: fuel._sum.cost ?? 0, maintenance: maintenance._sum.cost ?? 0, total };
        }),
    );
    res.json(costs.sort((a, b) => b.total - a.total));
});

export { router as analyticsRouter };
