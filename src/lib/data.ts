import {
    STATUS_META,
    type StatusKey,
    type VehicleType,
    type Role,
} from './tokens';

export type Vehicle = {
    id: string;
    regNo: string;
    name: string;
    model: string;
    type: VehicleType;
    capacity: number; // kg
    odometer: number; // km
    acquisitionCost: number;
    status: StatusKey;
    utilization: number; // %
    fuelEfficiency: number; // km/l
};

export type Driver = {
    id: string;
    name: string;
    licenseNo: string;
    vehicleCategory: VehicleType;
    expiryDate: string;
    contact: string;
    tripCompletionRate: number;
    safetyRating: number; // out of 5
    status: StatusKey;
    avatarHue: number;
};

export type Trip = {
    id: string;
    ref: string;
    source: string;
    destination: string;
    vehicleId: string;
    vehicleReg: string;
    driverId: string;
    driverName: string;
    cargoWeight: number;
    distance: number;
    status: 'draft' | 'dispatched' | 'completed' | 'cancelled';
    progress: number;
    eta: string;
    startedAt: string;
};

export type MaintenanceLog = {
    id: string;
    vehicleId: string;
    vehicleReg: string;
    serviceType: string;
    cost: number;
    logDate: string;
    status: 'scheduled' | 'in_progress' | 'completed';
    technician: string;
};

export type FuelLog = {
    id: string;
    vehicleId: string;
    vehicleReg: string;
    liters: number;
    cost: number;
    date: string;
    odometer: number;
    station: string;
};

export type ExpenseLog = {
    id: string;
    vehicleId: string;
    vehicleReg: string;
    category: 'Toll' | 'Misc';
    description: string;
    cost: number;
    date: string;
};

export const VEHICLES: Vehicle[] = [
    { id: 'v1', regNo: 'TO-4410', name: 'Hauler Alpha', model: 'Volvo FH16 2022', type: 'Truck', capacity: 12000, odometer: 184220, acquisitionCost: 142000, status: 'on_trip', utilization: 88, fuelEfficiency: 3.2 },
    { id: 'v2', regNo: 'TO-4411', name: 'Metro Glide', model: 'Ford Transit 2023', type: 'Van', capacity: 3500, odometer: 92100, acquisitionCost: 58000, status: 'available', utilization: 72, fuelEfficiency: 8.4 },
    { id: 'v3', regNo: 'TO-4412', name: 'City Sprint', model: 'Mercedes Metris', type: 'Mini Van', capacity: 1500, odometer: 64500, acquisitionCost: 41000, status: 'available', utilization: 64, fuelEfficiency: 11.2 },
    { id: 'v4', regNo: 'TO-4413', name: 'Heavy Duty Mack', model: 'Mash RX 2021', type: 'Truck', capacity: 12000, odometer: 312800, acquisitionCost: 168000, status: 'in_shop', utilization: 0, fuelEfficiency: 2.9 },
    { id: 'v5', regNo: 'TO-4414', name: 'Cargo Bird', model: 'Iveco Daily', type: 'Van', capacity: 3500, odometer: 121300, acquisitionCost: 62000, status: 'dispatched', utilization: 79, fuelEfficiency: 7.8 },
    { id: 'v6', regNo: 'TO-4415', name: 'Micro Flow', model: 'Nissan NV200', type: 'Mini Van', capacity: 1500, odometer: 48900, acquisitionCost: 32000, status: 'off_duty', utilization: 38, fuelEfficiency: 12.6 },
    { id: 'v7', regNo: 'TO-4416', name: 'Titan Beta', model: 'Scania R450', type: 'Truck', capacity: 12000, odometer: 221400, acquisitionCost: 158000, status: 'on_trip', utilization: 91, fuelEfficiency: 3.0 },
    { id: 'v8', regNo: 'TO-4417', name: 'Urban Pulse', model: 'RAM ProMaster', type: 'Van', capacity: 3500, odometer: 78600, acquisitionCost: 55000, status: 'available', utilization: 67, fuelEfficiency: 8.1 },
    { id: 'v9', regNo: 'TO-4418', name: 'Nimble One', model: 'Toyota HiAce', type: 'Mini Van', capacity: 1500, odometer: 39200, acquisitionCost: 36000, status: 'retired', utilization: 0, fuelEfficiency: 10.4 },
    { id: 'v10', regNo: 'TO-4419', name: 'Atlas Haul', model: 'MAN TGX 2023', type: 'Truck', capacity: 12000, odometer: 51200, acquisitionCost: 174000, status: 'available', utilization: 54, fuelEfficiency: 3.4 },
];

export const DRIVERS: Driver[] = [
    { id: 'd1', name: 'Marcus Bellweather', licenseNo: 'DL-882210', vehicleCategory: 'Truck', expiryDate: '2027-08-14', contact: '+1 415 555 0192', tripCompletionRate: 96, safetyRating: 4.8, status: 'off_duty', avatarHue: 210 },
    { id: 'd2', name: 'Priya Raman', licenseNo: 'DL-771204', vehicleCategory: 'Van', expiryDate: '2026-03-02', contact: '+1 415 555 0143', tripCompletionRate: 99, safetyRating: 4.9, status: 'on_trip', avatarHue: 160 },
    { id: 'd3', name: 'Diego Santoro', licenseNo: 'DL-665301', vehicleCategory: 'Mini Van', expiryDate: '2025-11-22', contact: '+1 415 555 0177', tripCompletionRate: 91, safetyRating: 4.3, status: 'on_trip', avatarHue: 30 },
    { id: 'd4', name: 'Hana Kovalenko', licenseNo: 'DL-550877', vehicleCategory: 'Truck', expiryDate: '2028-01-09', contact: '+1 415 555 0118', tripCompletionRate: 94, safetyRating: 4.6, status: 'off_duty', avatarHue: 280 },
    { id: 'd5', name: 'Liam Foster', licenseNo: 'DL-442190', vehicleCategory: 'Van', expiryDate: '2024-09-30', contact: '+1 415 555 0102', tripCompletionRate: 82, safetyRating: 3.9, status: 'suspended', avatarHue: 0 },
    { id: 'd6', name: 'Sana Akram', licenseNo: 'DL-330901', vehicleCategory: 'Mini Van', expiryDate: '2027-06-18', contact: '+1 415 555 0156', tripCompletionRate: 97, safetyRating: 4.7, status: 'off_duty', avatarHue: 190 },
];

export const TRIPS: Trip[] = [
    { id: 't1', ref: 'TRP-9001', source: 'Northgate Depot', destination: 'Harbor Hub 4', vehicleId: 'v1', vehicleReg: 'TO-4410', driverId: 'd1', driverName: 'Marcus Bellweather', cargoWeight: 10800, distance: 412, status: 'dispatched', progress: 42, eta: '3h 12m', startedAt: '08:14' },
    { id: 't2', ref: 'TRP-9002', source: 'Eastfield Yard', destination: 'Riverside DC', vehicleId: 'v7', vehicleReg: 'TO-4416', driverId: 'd4', driverName: 'Hana Kovalenko', cargoWeight: 11500, distance: 286, status: 'dispatched', progress: 18, eta: '5h 40m', startedAt: '09:02' },
    { id: 't3', ref: 'TRP-9003', source: 'Central Depot A', destination: 'Westport Mall', vehicleId: 'v5', vehicleReg: 'TO-4414', driverId: 'd2', driverName: 'Priya Raman', cargoWeight: 2100, distance: 96, status: 'dispatched', progress: 71, eta: '1h 02m', startedAt: '07:30' },
    { id: 't4', ref: 'TRP-9004', source: 'Northgate Depot', destination: 'Airport Cargo T2', vehicleId: 'v3', vehicleReg: 'TO-4412', driverId: 'd3', driverName: 'Diego Santoro', cargoWeight: 980, distance: 58, status: 'completed', progress: 100, eta: 'Arrived', startedAt: '06:20' },
    { id: 't5', ref: 'TRP-9005', source: 'Eastfield Yard', destination: 'Industrial Park 9', vehicleId: 'v9', vehicleReg: 'TO-4418', driverId: 'd6', driverName: 'Sana Akram', cargoWeight: 1850, distance: 142, status: 'draft', progress: 0, eta: 'Pending', startedAt: '—' },
    { id: 't6', ref: 'TRP-9006', source: 'Central Depot A', destination: 'Lakeside DC', vehicleId: 'v10', vehicleReg: 'TO-4419', driverId: 'd5', driverName: 'Liam Foster', cargoWeight: 11400, distance: 318, status: 'cancelled', progress: 0, eta: 'Cancelled', startedAt: '—' },
];

export const MAINTENANCE_LOGS: MaintenanceLog[] = [
    { id: 'm1', vehicleId: 'v4', vehicleReg: 'TO-4413', serviceType: 'Brake Overhaul', cost: 1820, logDate: '2026-07-10', status: 'in_progress', technician: 'A. Mendez' },
    { id: 'm2', vehicleId: 'v9', vehicleReg: 'TO-4418', serviceType: 'Tire Rotation', cost: 240, logDate: '2026-07-08', status: 'completed', technician: 'J. Park' },
    { id: 'm3', vehicleId: 'v7', vehicleReg: 'TO-4416', serviceType: 'Engine Diagnostics', cost: 640, logDate: '2026-07-12', status: 'scheduled', technician: 'A. Mendez' },
    { id: 'm4', vehicleId: 'v1', vehicleReg: 'TO-4410', serviceType: 'Oil Change', cost: 310, logDate: '2026-07-05', status: 'completed', technician: 'R. Cole' },
    { id: 'm5', vehicleId: 'v5', vehicleReg: 'TO-4414', serviceType: 'Transmission Check', cost: 980, logDate: '2026-07-11', status: 'in_progress', technician: 'J. Park' },
    { id: 'm6', vehicleId: 'v10', vehicleReg: 'TO-4419', serviceType: 'Bodywork Repair', cost: 2240, logDate: '2026-06-28', status: 'completed', technician: 'R. Cole' },
];

export const FUEL_LOGS: FuelLog[] = [
    { id: 'f1', vehicleId: 'v1', vehicleReg: 'TO-4410', liters: 180, cost: 243, date: '2026-07-11', odometer: 184220, station: 'FuelPro North' },
    { id: 'f2', vehicleId: 'v5', vehicleReg: 'TO-4414', liters: 62, cost: 84, date: '2026-07-10', odometer: 121300, station: 'QuickFuel East' },
    { id: 'f3', vehicleId: 'v7', vehicleReg: 'TO-4416', liters: 210, cost: 283, date: '2026-07-09', odometer: 221400, station: 'FuelPro Central' },
    { id: 'f4', vehicleId: 'v3', vehicleReg: 'TO-4412', liters: 38, cost: 51, date: '2026-07-08', odometer: 64500, station: 'QuickFuel West' },
    { id: 'f5', vehicleId: 'v9', vehicleReg: 'TO-4418', liters: 55, cost: 74, date: '2026-07-07', odometer: 78600, station: 'FuelPro East' },
];

export const EXPENSE_LOGS: ExpenseLog[] = [
    { id: 'e1', vehicleId: 'v1', vehicleReg: 'TO-4410', category: 'Toll', description: 'Highway 5 Toll Pass', cost: 48, date: '2026-07-11' },
    { id: 'e2', vehicleId: 'v7', vehicleReg: 'TO-4416', category: 'Misc', description: 'Driver Overnight Allowance', cost: 120, date: '2026-07-10' },
    { id: 'e3', vehicleId: 'v5', vehicleReg: 'TO-4414', category: 'Toll', description: 'Bridge Crossing Fee', cost: 32, date: '2026-07-09' },
    { id: 'e4', vehicleId: 'v9', vehicleReg: 'TO-4418', category: 'Misc', description: 'Loading Dock Fee', cost: 65, date: '2026-07-08' },
];

export const DEPOTS = [
    'Northgate Depot',
    'Eastfield Yard',
    'Central Depot A',
    'Harbor Hub 4',
    'Riverside DC',
    'Westport Mall',
    'Airport Cargo T2',
    'Industrial Park 9',
    'Lakeside DC',
];

export const NOTIFICATIONS = [
    { id: 'n1', title: 'Maintenance Due', body: 'TO-4413 brake overhaul scheduled for today', tone: 'warning' as const, time: '12m ago' },
    { id: 'n2', title: 'Trip Alert', body: 'TRP-9002 entered low-signal zone near Mile 86', tone: 'info' as const, time: '38m ago' },
    { id: 'n3', title: 'Trip Completed', body: 'TRP-9004 arrived at Airport Cargo T2', tone: 'success' as const, time: '1h ago' },
    { id: 'n4', title: 'License Expiring', body: 'Liam Foster license expires in 84 days', tone: 'warning' as const, time: '3h ago' },
];

export const TESTIMONIALS = [
    { name: 'Eleanor Voss', role: 'Fleet Director, Meridian Logistics', quote: 'TransitOps cut our dispatch planning time in half. The live board alone paid for the platform in a quarter.', hue: 210 },
    { name: 'Caleb Mensah', role: 'COO, Northwind Freight', quote: 'We finally have a single pane for safety ratings, maintenance, and fuel. The role-based access keeps each team focused.', hue: 160 },
    { name: 'Yuki Tanaka', role: 'Safety Officer, Coastal Express', quote: 'The safety profiles and suspension rules are exactly what compliance needed. Audit prep went from days to hours.', hue: 30 },
];

export const FAQS = [
    { q: 'Which vehicle types does TransitOps support?', a: 'The platform is tuned for three core fleet types: Trucks, Mini Vans, and Vans. Each type carries its own capacity and validation rules across dispatch and maintenance.' },
    { q: 'How do role-based access controls work?', a: 'Every user is assigned one of four roles — Fleet Manager, Dispatcher, Safety Officer, or Financial Analyst. Each role has a granular matrix of full access, view-only, or disabled permissions across every module.' },
    { q: 'Can I track trips in real time?', a: 'Yes. The Advanced Trip Dispatcher renders a live board with route cards, progress, and ETA timers so dispatchers always know where every load stands.' },
    { q: 'Does TransitOps handle fuel and expense tracking?', a: 'Fuel logs and other expenses (tolls, misc) are captured separately, with an automatically computed Total Operational Cost summary pinned to the ledger.' },
    { q: 'Is the platform responsive on mobile?', a: 'Fully. Navigation collapses, tables convert to cards, and every workflow scales cleanly from desktop down to tablet and mobile widths.' },
];

export const MONTHLY_REVENUE = [
    { month: 'Jan', value: 142 },
    { month: 'Feb', value: 168 },
    { month: 'Mar', value: 151 },
    { month: 'Apr', value: 189 },
    { month: 'May', value: 204 },
    { month: 'Jun', value: 176 },
    { month: 'Jul', value: 232 },
];

export const COSTLIEST_VEHICLES = [
    { reg: 'TO-4413', name: 'Heavy Duty Mack', cost: 8420, roi: -4.2 },
    { reg: 'TO-4410', name: 'Hauler Alpha', cost: 6180, roi: 18.6 },
    { reg: 'TO-4416', name: 'Titan Beta', cost: 5740, roi: 21.3 },
    { reg: 'TO-4414', name: 'Cargo Bird', cost: 3920, roi: 14.8 },
    { reg: 'TO-4419', name: 'Atlas Haul', cost: 3110, roi: 9.4 },
];

export const PERMISSION_MATRIX: Record<Role, Record<string, 'full' | 'view' | 'disabled'>> = {
    'Fleet Manager': { Dashboard: 'full', Fleet: 'full', Drivers: 'full', Trips: 'full', Maintenance: 'full', 'Fuel & Expenses': 'view', Analytics: 'full', Settings: 'full' },
    Dispatcher: { Dashboard: 'view', Fleet: 'view', Drivers: 'view', Trips: 'full', Maintenance: 'view', 'Fuel & Expenses': 'disabled', Analytics: 'view', Settings: 'view' },
    'Safety Officer': { Dashboard: 'view', Fleet: 'view', Drivers: 'full', Trips: 'view', Maintenance: 'full', 'Fuel & Expenses': 'disabled', Analytics: 'view', Settings: 'view' },
    'Financial Analyst': { Dashboard: 'view', Fleet: 'view', Drivers: 'disabled', Trips: 'view', Maintenance: 'view', 'Fuel & Expenses': 'full', Analytics: 'full', Settings: 'view' },
};

export const DASHBOARD_METRICS = {
    activeVehicles: 4,
    availableVehicles: 3,
    inMaintenance: 1,
    activeTrips: 3,
    pendingTrips: 2,
    driversOnDuty: 3,
    utilization: 68,
};

export const VEHICLE_STATUS_DIST = [
    { label: 'On Trip', value: 30, tone: 'info' as const },
    { label: 'Available', value: 40, tone: 'success' as const },
    { label: 'In Shop', value: 10, tone: 'warning' as const },
    { label: 'Dispatched', value: 10, tone: 'info' as const },
    { label: 'Off Duty', value: 10, tone: 'neutral' as const },
];

export function statusLabel(s: StatusKey) {
    return STATUS_META[s].label;
}
