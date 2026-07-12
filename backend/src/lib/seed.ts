/**
 * TransitOps Database Seed
 * Populates SQLite with the same mock data used in the frontend.
 * Run: npm run db:seed
 */
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding TransitOps database…\n');

    // ── Clean existing data (in dependency order) ──────────────────────────
    await prisma.expenseLog.deleteMany();
    await prisma.fuelLog.deleteMany();
    await prisma.maintenanceLog.deleteMany();
    await prisma.trip.deleteMany();
    await prisma.driver.deleteMany();
    await prisma.vehicle.deleteMany();
    await prisma.user.deleteMany();

    // ── Users ──────────────────────────────────────────────────────────────
    const passwordHash = await bcrypt.hash('transitops123', 12);
    const users = await prisma.user.createMany({
        data: [
            { email: 'manager@transitops.io', passwordHash, name: 'Raven K.', role: 'Fleet Manager' },
            { email: 'dispatcher@transitops.io', passwordHash, name: 'Sam D.', role: 'Dispatcher' },
            { email: 'safety@transitops.io', passwordHash, name: 'Yuki T.', role: 'Safety Officer' },
            { email: 'finance@transitops.io', passwordHash, name: 'Cal M.', role: 'Financial Analyst' },
        ],
    });
    console.log(`✅ Created ${users.count} users`);

    // ── Vehicles ───────────────────────────────────────────────────────────
    const vehicleData = [
        { regNo: 'TO-4410', name: 'Hauler Alpha', model: 'Volvo FH16 2022', type: 'Truck', capacity: 12000, odometer: 184220, acquisitionCost: 142000, status: 'available', utilization: 88, fuelEfficiency: 3.2 },
        { regNo: 'TO-4411', name: 'Metro Glide', model: 'Ford Transit 2023', type: 'Van', capacity: 3500, odometer: 92100, acquisitionCost: 58000, status: 'available', utilization: 72, fuelEfficiency: 8.4 },
        { regNo: 'TO-4412', name: 'City Sprint', model: 'Mercedes Metris', type: 'Mini Van', capacity: 1500, odometer: 64500, acquisitionCost: 41000, status: 'available', utilization: 64, fuelEfficiency: 11.2 },
        { regNo: 'TO-4413', name: 'Heavy Duty Mack', model: 'Mash RX 2021', type: 'Truck', capacity: 12000, odometer: 312800, acquisitionCost: 168000, status: 'in_shop', utilization: 0, fuelEfficiency: 2.9 },
        { regNo: 'TO-4414', name: 'Cargo Bird', model: 'Iveco Daily', type: 'Van', capacity: 3500, odometer: 121300, acquisitionCost: 62000, status: 'available', utilization: 79, fuelEfficiency: 7.8 },
        { regNo: 'TO-4415', name: 'Micro Flow', model: 'Nissan NV200', type: 'Mini Van', capacity: 1500, odometer: 48900, acquisitionCost: 32000, status: 'off_duty', utilization: 38, fuelEfficiency: 12.6 },
        { regNo: 'TO-4416', name: 'Titan Beta', model: 'Scania R450', type: 'Truck', capacity: 12000, odometer: 221400, acquisitionCost: 158000, status: 'available', utilization: 91, fuelEfficiency: 3.0 },
        { regNo: 'TO-4417', name: 'Urban Pulse', model: 'RAM ProMaster', type: 'Van', capacity: 3500, odometer: 78600, acquisitionCost: 55000, status: 'available', utilization: 67, fuelEfficiency: 8.1 },
        { regNo: 'TO-4418', name: 'Nimble One', model: 'Toyota HiAce', type: 'Mini Van', capacity: 1500, odometer: 39200, acquisitionCost: 36000, status: 'retired', utilization: 0, fuelEfficiency: 10.4 },
        { regNo: 'TO-4419', name: 'Atlas Haul', model: 'MAN TGX 2023', type: 'Truck', capacity: 12000, odometer: 51200, acquisitionCost: 174000, status: 'available', utilization: 54, fuelEfficiency: 3.4 },
    ];
    const vehicles = await Promise.all(vehicleData.map((v) => prisma.vehicle.create({ data: v })));
    console.log(`✅ Created ${vehicles.length} vehicles`);

    // Create a map for easy lookup
    const vMap = Object.fromEntries(vehicles.map((v) => [v.regNo, v]));

    // ── Drivers ────────────────────────────────────────────────────────────
    const driverData = [
        { name: 'Marcus Bellweather', licenseNo: 'DL-882210', vehicleCategory: 'Truck', expiryDate: '2027-08-14', contact: '+1 415 555 0192', tripCompletionRate: 96, safetyRating: 4.8, status: 'off_duty', avatarHue: 210 },
        { name: 'Priya Raman', licenseNo: 'DL-771204', vehicleCategory: 'Van', expiryDate: '2026-03-02', contact: '+1 415 555 0143', tripCompletionRate: 99, safetyRating: 4.9, status: 'off_duty', avatarHue: 160 },
        { name: 'Diego Santoro', licenseNo: 'DL-665301', vehicleCategory: 'Mini Van', expiryDate: '2025-11-22', contact: '+1 415 555 0177', tripCompletionRate: 91, safetyRating: 4.3, status: 'off_duty', avatarHue: 30 },
        { name: 'Hana Kovalenko', licenseNo: 'DL-550877', vehicleCategory: 'Truck', expiryDate: '2028-01-09', contact: '+1 415 555 0118', tripCompletionRate: 94, safetyRating: 4.6, status: 'off_duty', avatarHue: 280 },
        { name: 'Liam Foster', licenseNo: 'DL-442190', vehicleCategory: 'Van', expiryDate: '2024-09-30', contact: '+1 415 555 0102', tripCompletionRate: 82, safetyRating: 3.9, status: 'suspended', avatarHue: 0 },
        { name: 'Sana Akram', licenseNo: 'DL-330901', vehicleCategory: 'Mini Van', expiryDate: '2027-06-18', contact: '+1 415 555 0156', tripCompletionRate: 97, safetyRating: 4.7, status: 'off_duty', avatarHue: 190 },
    ];
    const drivers = await Promise.all(driverData.map((d) => prisma.driver.create({ data: d })));
    console.log(`✅ Created ${drivers.length} drivers`);

    const dMap = Object.fromEntries(drivers.map((d) => [d.name, d]));

    // ── Trips (completed + cancelled for history) ──────────────────────────
    const tripData = [
        { ref: 'TRP-9004', source: 'Northgate Depot', destination: 'Airport Cargo T2', vehicleId: vMap['TO-4412'].id, driverId: dMap['Diego Santoro'].id, cargoWeight: 980, distance: 58, status: 'completed', progress: 100, eta: 'Arrived', startedAt: '06:20' },
        { ref: 'TRP-9006', source: 'Central Depot A', destination: 'Lakeside DC', vehicleId: vMap['TO-4419'].id, driverId: dMap['Liam Foster'].id, cargoWeight: 11400, distance: 318, status: 'cancelled', progress: 0, eta: 'Cancelled', startedAt: '—' },
    ];
    const trips = await Promise.all(tripData.map((t) => prisma.trip.create({ data: t })));
    console.log(`✅ Created ${trips.length} trips (historical)`);

    // ── Maintenance logs ────────────────────────────────────────────────────
    const maintenanceData = [
        { vehicleId: vMap['TO-4413'].id, serviceType: 'Brake Overhaul', cost: 1820, logDate: '2026-07-10', status: 'in_progress', technician: 'A. Mendez' },
        { vehicleId: vMap['TO-4418'].id, serviceType: 'Tire Rotation', cost: 240, logDate: '2026-07-08', status: 'completed', technician: 'J. Park' },
        { vehicleId: vMap['TO-4416'].id, serviceType: 'Engine Diagnostics', cost: 640, logDate: '2026-07-12', status: 'scheduled', technician: 'A. Mendez' },
        { vehicleId: vMap['TO-4410'].id, serviceType: 'Oil Change', cost: 310, logDate: '2026-07-05', status: 'completed', technician: 'R. Cole' },
        { vehicleId: vMap['TO-4414'].id, serviceType: 'Transmission Check', cost: 980, logDate: '2026-07-11', status: 'in_progress', technician: 'J. Park' },
        { vehicleId: vMap['TO-4419'].id, serviceType: 'Bodywork Repair', cost: 2240, logDate: '2026-06-28', status: 'completed', technician: 'R. Cole' },
    ];
    await prisma.maintenanceLog.createMany({ data: maintenanceData });
    console.log(`✅ Created ${maintenanceData.length} maintenance logs`);

    // ── Fuel logs ───────────────────────────────────────────────────────────
    const fuelData = [
        { vehicleId: vMap['TO-4410'].id, liters: 180, cost: 243, date: '2026-07-11', odometer: 184220, station: 'FuelPro North' },
        { vehicleId: vMap['TO-4414'].id, liters: 62, cost: 84, date: '2026-07-10', odometer: 121300, station: 'QuickFuel East' },
        { vehicleId: vMap['TO-4416'].id, liters: 210, cost: 283, date: '2026-07-09', odometer: 221400, station: 'FuelPro Central' },
        { vehicleId: vMap['TO-4412'].id, liters: 38, cost: 51, date: '2026-07-08', odometer: 64500, station: 'QuickFuel West' },
        { vehicleId: vMap['TO-4417'].id, liters: 55, cost: 74, date: '2026-07-07', odometer: 78600, station: 'FuelPro East' },
    ];
    await prisma.fuelLog.createMany({ data: fuelData });
    console.log(`✅ Created ${fuelData.length} fuel logs`);

    // ── Expense logs ────────────────────────────────────────────────────────
    const expenseData = [
        { vehicleId: vMap['TO-4410'].id, category: 'Toll', description: 'Highway 5 Toll Pass', cost: 48, date: '2026-07-11' },
        { vehicleId: vMap['TO-4416'].id, category: 'Misc', description: 'Driver Overnight Allowance', cost: 120, date: '2026-07-10' },
        { vehicleId: vMap['TO-4414'].id, category: 'Toll', description: 'Bridge Crossing Fee', cost: 32, date: '2026-07-09' },
        { vehicleId: vMap['TO-4417'].id, category: 'Misc', description: 'Loading Dock Fee', cost: 65, date: '2026-07-08' },
    ];
    await prisma.expenseLog.createMany({ data: expenseData });
    console.log(`✅ Created ${expenseData.length} expense logs`);

    console.log('\n🎉 Seed complete!\n');
    console.log('Default credentials (all share same password: transitops123):');
    console.log('  Fleet Manager:     manager@transitops.io');
    console.log('  Dispatcher:        dispatcher@transitops.io');
    console.log('  Safety Officer:    safety@transitops.io');
    console.log('  Financial Analyst: finance@transitops.io\n');
}

main()
    .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
    .finally(() => prisma.$disconnect());
