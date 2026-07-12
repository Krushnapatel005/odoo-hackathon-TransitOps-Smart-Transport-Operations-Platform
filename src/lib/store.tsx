/**
 * TransitOps Global Store
 * React Context + useReducer — initialized from mock data.
 * All views read from and dispatch to this store.
 */
import { createContext, useContext, useReducer, type ReactNode } from 'react';
import {
    VEHICLES,
    DRIVERS,
    TRIPS,
    MAINTENANCE_LOGS,
    FUEL_LOGS,
    EXPENSE_LOGS,
    type Vehicle,
    type Driver,
    type Trip,
    type MaintenanceLog,
    type FuelLog,
    type ExpenseLog,
} from './data';
import type { StatusKey } from './tokens';

// ─── State ───────────────────────────────────────────────────────────────────

export interface AppState {
    vehicles: Vehicle[];
    drivers: Driver[];
    trips: Trip[];
    maintenanceLogs: MaintenanceLog[];
    fuelLogs: FuelLog[];
    expenseLogs: ExpenseLog[];
}

const initialState: AppState = {
    vehicles: [],
    drivers: [],
    trips: [],
    maintenanceLogs: [],
    fuelLogs: [],
    expenseLogs: [],
};

// ─── Actions ─────────────────────────────────────────────────────────────────

export type Action =
    // Vehicles
    | { type: 'ADD_VEHICLE'; payload: Vehicle }
    | { type: 'UPDATE_VEHICLE_STATUS'; payload: { id: string; status: StatusKey } }
    | { type: 'DELETE_VEHICLE'; payload: { id: string } }
    // Drivers
    | { type: 'ADD_DRIVER'; payload: Driver }
    | { type: 'UPDATE_DRIVER_STATUS'; payload: { id: string; status: StatusKey } }
    | { type: 'DELETE_DRIVER'; payload: { id: string } }
    // Trips
    | { type: 'ADD_TRIP'; payload: Trip }
    | { type: 'DISPATCH_TRIP'; payload: { id: string } }
    | { type: 'COMPLETE_TRIP'; payload: { id: string } }
    | { type: 'CANCEL_TRIP'; payload: { id: string } }
    // Global
    | { type: 'SET_INITIAL_DATA'; payload: Partial<AppState> }
    // Maintenance
    | { type: 'ADD_MAINTENANCE_LOG'; payload: MaintenanceLog }
    | { type: 'UPDATE_MAINTENANCE_STATUS'; payload: { id: string; status: MaintenanceLog['status'] } }
    // Fuel & Expenses
    | { type: 'ADD_FUEL_LOG'; payload: FuelLog }
    | { type: 'ADD_EXPENSE_LOG'; payload: ExpenseLog };

// ─── Reducer ─────────────────────────────────────────────────────────────────

function reducer(state: AppState, action: Action): AppState {
    switch (action.type) {
        // ── Global ──
        case 'SET_INITIAL_DATA':
            return { ...state, ...action.payload };

        // ── Vehicles ──
        case 'ADD_VEHICLE':
            return { ...state, vehicles: [action.payload, ...state.vehicles] };

        case 'UPDATE_VEHICLE_STATUS':
            return {
                ...state,
                vehicles: state.vehicles.map((v) =>
                    v.id === action.payload.id ? { ...v, status: action.payload.status } : v,
                ),
            };

        case 'DELETE_VEHICLE':
            return {
                ...state,
                vehicles: state.vehicles.filter((v) => v.id !== action.payload.id),
            };

        // ── Drivers ──
        case 'ADD_DRIVER':
            return { ...state, drivers: [action.payload, ...state.drivers] };

        case 'UPDATE_DRIVER_STATUS':
            return {
                ...state,
                drivers: state.drivers.map((d) =>
                    d.id === action.payload.id ? { ...d, status: action.payload.status } : d,
                ),
            };

        case 'DELETE_DRIVER':
            return {
                ...state,
                drivers: state.drivers.filter((d) => d.id !== action.payload.id),
            };

        // ── Trips ──
        case 'ADD_TRIP':
            return { ...state, trips: [action.payload, ...state.trips] };

        case 'DISPATCH_TRIP':
            return {
                ...state,
                trips: state.trips.map((t) =>
                    t.id === action.payload.id
                        ? { ...t, status: 'dispatched', startedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }) }
                        : t,
                ),
            };

        case 'COMPLETE_TRIP':
            return {
                ...state,
                trips: state.trips.map((t) =>
                    t.id === action.payload.id
                        ? { ...t, status: 'completed', progress: 100, eta: 'Arrived' }
                        : t,
                ),
            };

        case 'CANCEL_TRIP':
            return {
                ...state,
                trips: state.trips.map((t) =>
                    t.id === action.payload.id
                        ? { ...t, status: 'cancelled', progress: 0, eta: 'Cancelled' }
                        : t,
                ),
            };

        // ── Maintenance ──
        case 'ADD_MAINTENANCE_LOG': {
            // Auto-set the vehicle status to 'in_shop' when a maintenance log is added with in_progress status
            const updatedVehicles =
                action.payload.status === 'in_progress'
                    ? state.vehicles.map((v) =>
                          v.regNo === action.payload.vehicleReg ? { ...v, status: 'in_shop' as StatusKey } : v,
                      )
                    : state.vehicles;
            return {
                ...state,
                vehicles: updatedVehicles,
                maintenanceLogs: [action.payload, ...state.maintenanceLogs],
            };
        }

        case 'UPDATE_MAINTENANCE_STATUS': {
            const updatedLogs = state.maintenanceLogs.map((m) =>
                m.id === action.payload.id ? { ...m, status: action.payload.status } : m,
            );
            // If completing a maintenance log, set the vehicle back to 'available'
            let updatedVehicles = state.vehicles;
            if (action.payload.status === 'completed') {
                const log = state.maintenanceLogs.find((m) => m.id === action.payload.id);
                if (log) {
                    updatedVehicles = state.vehicles.map((v) =>
                        v.regNo === log.vehicleReg && v.status === 'in_shop'
                            ? { ...v, status: 'available' as StatusKey }
                            : v,
                    );
                }
            }
            return { ...state, vehicles: updatedVehicles, maintenanceLogs: updatedLogs };
        }

        // ── Fuel & Expenses ──
        case 'ADD_FUEL_LOG':
            return { ...state, fuelLogs: [action.payload, ...state.fuelLogs] };

        case 'ADD_EXPENSE_LOG':
            return { ...state, expenseLogs: [action.payload, ...state.expenseLogs] };

        default:
            return state;
    }
}

// ─── Context ─────────────────────────────────────────────────────────────────

const StoreContext = createContext<{
    state: AppState;
    dispatch: React.Dispatch<Action>;
} | null>(null);

import { useEffect, useRef } from 'react';
import { vehiclesApi, driversApi, tripsApi, maintenanceApi, fuelApi } from './api';

// ─── Data shape normalizers ───────────────────────────────────────────────────
// The backend returns relational objects (vehicle: {regNo}, driver: {name})
// The frontend Trip type uses flat vehicleReg / driverName fields.
function normalizeTrip(t: any): Trip {
    return {
        id: t.id,
        ref: t.ref,
        source: t.source,
        destination: t.destination,
        vehicleId: t.vehicleId,
        vehicleReg: t.vehicle?.regNo ?? t.vehicleReg ?? '',
        driverId: t.driverId,
        driverName: t.driver?.name ?? t.driverName ?? '',
        cargoWeight: t.cargoWeight,
        distance: t.distance,
        status: t.status,
        progress: t.progress ?? 0,
        eta: t.eta ?? 'Pending',
        startedAt: t.startedAt ?? '—',
    };
}

function normalizeMaintenance(m: any): MaintenanceLog {
    return {
        id: m.id,
        vehicleId: m.vehicleId,
        vehicleReg: m.vehicle?.regNo ?? m.vehicleReg ?? '',
        serviceType: m.serviceType,
        cost: m.cost,
        logDate: m.logDate,
        status: m.status,
        technician: m.technician,
    };
}

function normalizeFuelLog(f: any): FuelLog {
    return {
        id: f.id,
        vehicleId: f.vehicleId,
        vehicleReg: f.vehicle?.regNo ?? f.vehicleReg ?? '',
        liters: f.liters,
        cost: f.cost,
        date: f.date,
        odometer: f.odometer,
        station: f.station,
    };
}

function normalizeExpenseLog(e: any): ExpenseLog {
    return {
        id: e.id,
        vehicleId: e.vehicleId,
        vehicleReg: e.vehicle?.regNo ?? e.vehicleReg ?? '',
        category: e.category,
        description: e.description,
        cost: e.cost,
        date: e.date,
    };
}

export function StoreProvider({ children }: { children: ReactNode }) {
    const [state, baseDispatch] = useReducer(reducer, initialState);
    // Track whether initial load has run so we can re-trigger after login
    const loaded = useRef(false);

    useEffect(() => {
        async function loadData() {
            const token = localStorage.getItem('transitops_token');
            if (!token) return;
            try {
                const [vehicles, drivers, rawTrips, rawMaintenance, rawFuelLogs, rawExpenses] = await Promise.all([
                    vehiclesApi.list(),
                    driversApi.list(),
                    tripsApi.list(),
                    maintenanceApi.list(),
                    fuelApi.getLogs(),
                    fuelApi.getExpenses(),
                ]);
                baseDispatch({
                    type: 'SET_INITIAL_DATA',
                    payload: {
                        vehicles: vehicles as Vehicle[],
                        drivers: drivers as Driver[],
                        trips: (rawTrips as any[]).map(normalizeTrip),
                        maintenanceLogs: (rawMaintenance as any[]).map(normalizeMaintenance),
                        fuelLogs: (rawFuelLogs as any[]).map(normalizeFuelLog),
                        expenseLogs: (rawExpenses as any[]).map(normalizeExpenseLog),
                    },
                });
                loaded.current = true;
            } catch (err: any) {
                console.error(
                    `[Store.loadData] ${new Date().toISOString()}\n` +
                    `Message: ${err?.message}\n` +
                    `Stack  : ${err?.stack}`,
                );
            }
        }

        loadData();
        // Re-run whenever the token changes (e.g. after login)
        const onStorage = (e: StorageEvent) => {
            if (e.key === 'transitops_token' && e.newValue) loadData();
        };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    const dispatch = async (action: Action) => {
        try {
            switch (action.type) {
                // ── Drivers ──
                case 'ADD_DRIVER': {
                    const res = await driversApi.create({
                        name: action.payload.name,
                        licenseNo: action.payload.licenseNo,
                        vehicleCategory: action.payload.vehicleCategory,
                        expiryDate: action.payload.expiryDate,
                        contact: action.payload.contact,
                    });
                    baseDispatch({ type: 'ADD_DRIVER', payload: res as Driver });
                    break;
                }
                case 'UPDATE_DRIVER_STATUS': {
                    if (action.payload.status === 'suspended') {
                        await driversApi.suspend(action.payload.id);
                    } else if (action.payload.status === 'off_duty') {
                        await driversApi.reinstate(action.payload.id);
                    }
                    baseDispatch(action);
                    break;
                }
                case 'DELETE_DRIVER': {
                    await driversApi.delete(action.payload.id);
                    baseDispatch(action);
                    break;
                }
                
                // ── Vehicles ──
                case 'ADD_VEHICLE': {
                    const res = await vehiclesApi.create({
                        regNo: action.payload.regNo,
                        name: action.payload.name,
                        model: action.payload.model,
                        type: action.payload.type,
                        capacity: action.payload.capacity,
                        odometer: action.payload.odometer,
                        acquisitionCost: action.payload.acquisitionCost,
                        fuelEfficiency: action.payload.fuelEfficiency,
                    });
                    baseDispatch({ type: 'ADD_VEHICLE', payload: res as Vehicle });
                    break;
                }
                case 'UPDATE_VEHICLE_STATUS': {
                    await vehiclesApi.updateStatus(action.payload.id, action.payload.status);
                    baseDispatch(action);
                    break;
                }
                case 'DELETE_VEHICLE': {
                    await vehiclesApi.delete(action.payload.id);
                    baseDispatch(action);
                    break;
                }
                
                // ── Trips ──
                case 'ADD_TRIP': {
                    // Resolve vehicleId and driverId from regNo/name if needed
                    const tripVehicle = state.vehicles.find(
                        (v) => v.id === action.payload.vehicleId || v.regNo === action.payload.vehicleReg,
                    );
                    const tripDriver = state.drivers.find(
                        (d) => d.id === action.payload.driverId || d.name === action.payload.driverName,
                    );
                    if (!tripVehicle) throw new Error(`Vehicle not found for trip (vehicleReg: ${action.payload.vehicleReg})`);
                    if (!tripDriver) throw new Error(`Driver not found for trip (driverName: ${action.payload.driverName})`);
                    const res = await tripsApi.create({
                        source: action.payload.source,
                        destination: action.payload.destination,
                        vehicleId: tripVehicle.id,
                        driverId: tripDriver.id,
                        cargoWeight: action.payload.cargoWeight,
                        distance: action.payload.distance,
                    });
                    baseDispatch({ type: 'ADD_TRIP', payload: normalizeTrip(res) });
                    break;
                }
                case 'DISPATCH_TRIP': {
                    const dispatched = await tripsApi.dispatch(action.payload.id);
                    baseDispatch({ type: 'DISPATCH_TRIP', payload: { id: (dispatched as any).id ?? action.payload.id } });
                    break;
                }
                case 'COMPLETE_TRIP': {
                    const completed = await tripsApi.complete(action.payload.id);
                    baseDispatch({ type: 'COMPLETE_TRIP', payload: { id: (completed as any).id ?? action.payload.id } });
                    break;
                }
                case 'CANCEL_TRIP': {
                    await tripsApi.cancel(action.payload.id);
                    baseDispatch(action);
                    break;
                }
                
                // ── Maintenance ──
                case 'ADD_MAINTENANCE_LOG': {
                    const mv = state.vehicles.find((v) => v.regNo === action.payload.vehicleReg || v.id === action.payload.vehicleId);
                    if (!mv) throw new Error(`Vehicle not found for maintenance log (vehicleReg: ${action.payload.vehicleReg})`);
                    const res = await maintenanceApi.create({
                        vehicleId: mv.id,
                        serviceType: action.payload.serviceType,
                        cost: action.payload.cost,
                        logDate: action.payload.logDate,
                        technician: action.payload.technician,
                        status: action.payload.status,
                    });
                    baseDispatch({ type: 'ADD_MAINTENANCE_LOG', payload: normalizeMaintenance({ ...res, vehicle: { regNo: mv.regNo } }) });
                    break;
                }
                case 'UPDATE_MAINTENANCE_STATUS': {
                    await maintenanceApi.updateStatus(action.payload.id, action.payload.status);
                    baseDispatch(action);
                    break;
                }
                
                // ── Fuel & Expenses ──
                case 'ADD_FUEL_LOG': {
                    const fv = state.vehicles.find((v) => v.regNo === action.payload.vehicleReg || v.id === action.payload.vehicleId);
                    if (!fv) throw new Error(`Vehicle not found for fuel log (vehicleReg: ${action.payload.vehicleReg})`);
                    const res = await fuelApi.createLog({
                        vehicleId: fv.id,
                        liters: action.payload.liters,
                        cost: action.payload.cost,
                        date: action.payload.date,
                        odometer: action.payload.odometer,
                        station: action.payload.station,
                    });
                    baseDispatch({ type: 'ADD_FUEL_LOG', payload: normalizeFuelLog({ ...res, vehicle: { regNo: fv.regNo } }) });
                    break;
                }
                case 'ADD_EXPENSE_LOG': {
                    const ev = state.vehicles.find((v) => v.regNo === action.payload.vehicleReg || v.id === action.payload.vehicleId);
                    if (!ev) throw new Error(`Vehicle not found for expense log (vehicleReg: ${action.payload.vehicleReg})`);
                    const res = await fuelApi.createExpense({
                        vehicleId: ev.id,
                        category: action.payload.category,
                        description: action.payload.description,
                        cost: action.payload.cost,
                        date: action.payload.date,
                    });
                    baseDispatch({ type: 'ADD_EXPENSE_LOG', payload: normalizeExpenseLog({ ...res, vehicle: { regNo: ev.regNo } }) });
                    break;
                }
                
                default:
                    baseDispatch(action);
            }
        } catch (error: any) {
            const msg = error?.message || 'Action failed';
            console.error(
                `[Store.dispatch] ${new Date().toISOString()}\n` +
                `Action : ${action.type}\n` +
                `Message: ${msg}\n` +
                `Stack  : ${error?.stack}`,
            );
            // Re-throw so the calling component can handle / display the error
            throw error;
        }
    };

    return <StoreContext.Provider value={{ state, dispatch: dispatch as React.Dispatch<Action> }}>{children}</StoreContext.Provider>;
}

export function useStore() {
    const ctx = useContext(StoreContext);
    if (!ctx) throw new Error('useStore must be used within StoreProvider');
    return ctx;
}

// ─── Derived selectors ────────────────────────────────────────────────────────

export function useDashboardMetrics(state: AppState) {
    const activeVehicles = state.vehicles.filter((v) =>
        ['on_trip', 'dispatched'].includes(v.status),
    ).length;
    const availableVehicles = state.vehicles.filter((v) => v.status === 'available').length;
    const inMaintenance = state.vehicles.filter((v) => v.status === 'in_shop').length;
    const activeTrips = state.trips.filter((t) => t.status === 'dispatched').length;
    const pendingTrips = state.trips.filter((t) => t.status === 'draft').length;
    const driversOnDuty = state.drivers.filter((d) => d.status === 'on_trip').length;
    const totalVehicles = state.vehicles.filter((v) => v.status !== 'retired').length;
    const utilization = totalVehicles > 0 ? Math.round((activeVehicles / totalVehicles) * 100) : 0;

    return { activeVehicles, availableVehicles, inMaintenance, activeTrips, pendingTrips, driversOnDuty, utilization };
}
