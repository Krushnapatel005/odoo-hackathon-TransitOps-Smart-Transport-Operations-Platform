import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Route,
    MapPin,
    Truck,
    User,
    Package,
    Ruler,
    ArrowRight,
    AlertCircle,
    CircleDot,
    Clock,
    CheckCircle2,
    FileText,
    Send,
    XCircle,
    Plus,
} from 'lucide-react';
import { Button, Card, Pill } from '../ui';
import { ProgressBar } from '../motion';
import { cn } from '../../lib/tokens';
import { DEPOTS } from '../../lib/data';
import { useStore } from '../../lib/store';
import { useRole } from '../../lib/roleContext';
import { hasFullAccess } from '../../lib/rbac';
import type { Trip } from '../../lib/data';

const STEPS = [
    { key: 'draft', label: 'Draft', icon: FileText },
    { key: 'dispatched', label: 'Dispatched', icon: Send },
    { key: 'completed', label: 'Completed', icon: CheckCircle2 },
    { key: 'cancelled', label: 'Cancelled', icon: XCircle },
] as const;

export function TripsView() {
    const { state, dispatch } = useStore();
    const role = useRole();
    const canEdit = hasFullAccess(role, 'trips');
    const [source, setSource] = useState(DEPOTS[0]);
    const [destination, setDestination] = useState(DEPOTS[3]);
    const [vehicleReg, setVehicleReg] = useState(state.vehicles[1]?.regNo ?? '');
    const [driverName, setDriverName] = useState(state.drivers[1]?.name ?? '');
    const [cargo, setCargo] = useState('');
    const [distance, setDistance] = useState('');
    const [stepFilter, setStepFilter] = useState<(typeof STEPS)[number]['key'] | 'all'>('all');

    const selectedVehicle = state.vehicles.find((v) => v.regNo === vehicleReg);
    const cargoNum = Number(cargo) || 0;
    const capacity = selectedVehicle?.capacity ?? 0;
    const overCapacity = cargoNum > 0 && cargoNum > capacity;
    const valid = source && destination && source !== destination && vehicleReg && driverName && cargoNum > 0 && !overCapacity;

    const availableVehicles = state.vehicles.filter((v) => v.status === 'available');
    const availableDrivers = state.drivers.filter((d) => d.status === 'off_duty' || d.status === 'available');

    const filteredTrips = stepFilter === 'all'
        ? state.trips
        : state.trips.filter((t) => t.status === stepFilter);

    function handleDispatch() {
        if (!valid) return;
        const newTrip: Trip = {
            id: `t${Date.now()}`,
            ref: `TRP-${9000 + state.trips.length + 1}`,
            source,
            destination,
            vehicleReg,
            driverName,
            cargoWeight: cargoNum,
            distance: Number(distance) || 0,
            status: 'dispatched',
            progress: 0,
            eta: 'Calculating…',
            startedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
        };
        dispatch({ type: 'ADD_TRIP', payload: newTrip });
        // Reset form
        setCargo(''); setDistance('');
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-1">
                <h1 className="font-display text-2xl font-extrabold tracking-tight">Advanced Trip Dispatcher</h1>
                <p className="text-sm text-muted">Plan dispatch workflows and track live transit on the board.</p>
            </div>

            {/* Status filter trail */}
            <Card className="!p-4">
                <div className="flex items-center gap-2 overflow-x-auto scrollbar-thin">
                    <button
                        onClick={() => setStepFilter('all')}
                        className={cn(
                            'flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition whitespace-nowrap',
                            stepFilter === 'all'
                                ? 'border-primary-500/50 bg-primary-500/15 text-primary-300'
                                : 'border-white/8 bg-white/4 text-muted hover:border-primary-500/30',
                        )}
                    >
                        All Trips
                    </button>
                    {STEPS.map((s, i) => {
                        const count = state.trips.filter((t) => t.status === s.key).length;
                        return (
                            <div key={s.key} className="flex items-center gap-2">
                                <button
                                    onClick={() => setStepFilter(s.key)}
                                    className={cn(
                                        'flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-semibold transition whitespace-nowrap',
                                        stepFilter === s.key
                                            ? 'border-primary-500/50 bg-primary-500/15 text-primary-300'
                                            : 'border-white/8 bg-white/4 text-muted hover:border-primary-500/30',
                                    )}
                                >
                                    <s.icon className="h-4 w-4" />
                                    {s.label}
                                    {count > 0 && (
                                        <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px]">{count}</span>
                                    )}
                                </button>
                                {i < STEPS.length - 1 && <ArrowRight className="h-4 w-4 shrink-0 text-white/15" />}
                            </div>
                        );
                    })}
                </div>
            </Card>

            <div className={cn('grid gap-6', canEdit ? 'lg:grid-cols-5' : 'lg:grid-cols-1')}>
                {/* Left — workflow creation form */}
                {canEdit && <Card className="lg:col-span-2">
                    <div className="mb-5 flex items-center gap-2.5">
                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary-500/15 text-primary-400">
                            <Route className="h-4.5 w-4.5" />
                        </div>
                        <div>
                            <h2 className="font-display text-sm font-bold">Create Trip</h2>
                            <p className="text-xs text-muted">Plan a new dispatch workflow</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <FormField label="Source Depot" icon={<MapPin className="h-4 w-4" />}>
                            <Select value={source} onChange={setSource} options={DEPOTS} />
                        </FormField>
                        <FormField label="Destination Hub" icon={<MapPin className="h-4 w-4" />}>
                            <Select value={destination} onChange={setDestination} options={DEPOTS} />
                        </FormField>

                        {source === destination && source && (
                            <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-300">
                                <AlertCircle className="h-4 w-4 shrink-0" />
                                Source and destination must be different.
                            </div>
                        )}

                        <FormField label="Vehicle (Available only)" icon={<Truck className="h-4 w-4" />}>
                            {availableVehicles.length === 0 ? (
                                <div className="rounded-xl border border-tertiary-500/20 bg-tertiary-500/10 px-3 py-2.5 text-xs text-tertiary-300">
                                    No available vehicles. Set a vehicle to "Available" in Fleet.
                                </div>
                            ) : (
                                <Select
                                    value={vehicleReg}
                                    onChange={setVehicleReg}
                                    options={availableVehicles.map((v) => `${v.regNo} · ${v.name} (${v.type})`)}
                                    rawValues={availableVehicles.map((v) => v.regNo)}
                                />
                            )}
                        </FormField>

                        <FormField label="Driver (Available only)" icon={<User className="h-4 w-4" />}>
                            {availableDrivers.length === 0 ? (
                                <div className="rounded-xl border border-tertiary-500/20 bg-tertiary-500/10 px-3 py-2.5 text-xs text-tertiary-300">
                                    No available drivers.
                                </div>
                            ) : (
                                <Select value={driverName} onChange={setDriverName} options={availableDrivers.map((d) => d.name)} />
                            )}
                        </FormField>

                        <FormField label="Cargo Weight (kg)" icon={<Package className="h-4 w-4" />}>
                            <input
                                type="number"
                                value={cargo}
                                onChange={(e) => setCargo(e.target.value)}
                                placeholder={`Max ${capacity.toLocaleString()} kg`}
                                className={cn(inputCls, overCapacity && 'border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20')}
                            />
                        </FormField>

                        <AnimatePresence>
                            {overCapacity && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-300"
                                >
                                    <AlertCircle className="h-4 w-4 shrink-0" />
                                    Cargo exceeds {selectedVehicle?.type} capacity of {capacity.toLocaleString()} kg by {(cargoNum - capacity).toLocaleString()} kg.
                                </motion.div>
                            )}
                            {cargoNum > 0 && !overCapacity && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex items-center justify-between rounded-xl border border-secondary-500/20 bg-secondary-500/8 px-3 py-2 text-xs text-secondary-300"
                                >
                                    <span>Capacity used</span>
                                    <span className="font-semibold">{Math.round((cargoNum / capacity) * 100)}%</span>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <FormField label="Planned Distance (km)" icon={<Ruler className="h-4 w-4" />}>
                            <input
                                type="number"
                                value={distance}
                                onChange={(e) => setDistance(e.target.value)}
                                placeholder="e.g. 240"
                                className={inputCls}
                            />
                        </FormField>

                        <Button
                            className="w-full"
                            disabled={!valid}
                            onClick={handleDispatch}
                            rightIcon={<Plus className="h-4 w-4" />}
                        >
                            Dispatch Trip
                        </Button>
                    </div>
                </Card>}

                {/* Right — live board */}
                <Card className={cn(canEdit ? 'lg:col-span-3' : 'lg:col-span-1')}>
                    <div className="mb-5 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="grid h-9 w-9 place-items-center rounded-xl bg-secondary-500/15 text-secondary-400">
                                <CircleDot className="h-4.5 w-4.5" />
                            </div>
                            <div>
                                <h2 className="font-display text-sm font-bold">Live Board</h2>
                                <p className="text-xs text-muted">Active route transit & timers</p>
                            </div>
                        </div>
                        <Pill tone="success">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-secondary-400" />
                            {state.trips.filter((t) => t.status === 'dispatched').length} in transit
                        </Pill>
                    </div>

                    <div className="space-y-3">
                        {filteredTrips.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Route className="h-8 w-8 text-muted" />
                                <p className="mt-3 text-sm font-semibold">No trips for this filter</p>
                                <p className="mt-1 text-xs text-muted">Try a different status filter or create a new trip.</p>
                            </div>
                        ) : (
                            filteredTrips.map((t) => (
                                <TripCard key={t.id} trip={t} dispatch={dispatch} canEdit={canEdit} />
                            ))
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}

function TripCard({ trip, dispatch, canEdit }: { trip: Trip; dispatch: ReturnType<typeof useStore>['dispatch']; canEdit: boolean }) {
    const isTransit = trip.status === 'dispatched';
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                'rounded-xl border p-4',
                isTransit ? 'border-primary-500/20 bg-primary-500/5' : 'border-white/6 bg-white/3',
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-primary-400">{trip.ref}</span>
                        <Pill tone={trip.status === 'dispatched' ? 'info' : trip.status === 'completed' ? 'success' : trip.status === 'draft' ? 'neutral' : 'danger'}>
                            {trip.status}
                        </Pill>
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-sm font-semibold">
                        <MapPin className="h-3.5 w-3.5 text-muted" />
                        <span>{trip.source}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-muted" />
                        <span>{trip.destination}</span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                        <span className="flex items-center gap-1"><Truck className="h-3 w-3" /> {trip.vehicleReg}</span>
                        <span className="flex items-center gap-1"><User className="h-3 w-3" /> {trip.driverName}</span>
                        <span className="flex items-center gap-1"><Package className="h-3 w-3" /> {trip.cargoWeight.toLocaleString()} kg</span>
                        {trip.distance > 0 && <span className="flex items-center gap-1"><Ruler className="h-3 w-3" /> {trip.distance} km</span>}
                    </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-1 text-sm font-bold">
                        {isTransit && <Clock className="h-3.5 w-3.5 text-primary-400" />}
                        {trip.eta}
                    </div>
                    <div className="text-[10px] text-muted">started {trip.startedAt}</div>
                    {/* Action buttons */}
                    {canEdit && trip.status === 'draft' && (
                        <button
                            onClick={() => dispatch({ type: 'DISPATCH_TRIP', payload: { id: trip.id } })}
                            className="flex items-center gap-1 rounded-lg border border-primary-500/30 bg-primary-500/10 px-2.5 py-1 text-[11px] font-semibold text-primary-300 transition hover:bg-primary-500/20"
                        >
                            <Send className="h-3 w-3" /> Dispatch
                        </button>
                    )}
                    {canEdit && isTransit && (
                        <div className="flex gap-1.5">
                            <button
                                onClick={() => dispatch({ type: 'COMPLETE_TRIP', payload: { id: trip.id } })}
                                className="flex items-center gap-1 rounded-lg border border-secondary-500/30 bg-secondary-500/10 px-2.5 py-1 text-[11px] font-semibold text-secondary-300 transition hover:bg-secondary-500/20"
                            >
                                <CheckCircle2 className="h-3 w-3" /> Complete
                            </button>
                            <button
                                onClick={() => dispatch({ type: 'CANCEL_TRIP', payload: { id: trip.id } })}
                                className="flex items-center gap-1 rounded-lg border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold text-red-300 transition hover:bg-red-500/20"
                            >
                                <XCircle className="h-3 w-3" /> Cancel
                            </button>
                        </div>
                    )}
                </div>
            </div>
            {isTransit && (
                <div className="mt-3">
                    <div className="mb-1 flex justify-between text-xs text-muted">
                        <span>Transit progress</span>
                        <span className="font-semibold text-neutralText">{trip.progress}%</span>
                    </div>
                    <ProgressBar value={trip.progress} tone="bg-primary-500" height="h-1.5" />
                </div>
            )}
        </motion.div>
    );
}

const inputCls =
    'w-full rounded-xl border border-white/8 bg-ink-850 py-2.5 pl-11 pr-4 text-sm text-neutralText placeholder:text-muted/70 outline-none transition appearance-none focus:border-primary-500/50 focus:bg-ink-800 focus:ring-2 focus:ring-primary-500/20';

function FormField({
    label,
    icon,
    children,
}: {
    label: string;
    icon: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-neutralText/90">{label}</label>
            <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
                    {icon}
                </span>
                {children}
            </div>
        </div>
    );
}

function Select({
    value,
    onChange,
    options,
    rawValues,
}: {
    value: string;
    onChange: (v: string) => void;
    options: string[];
    rawValues?: string[];
}) {
    const [open, setOpen] = useState(false);
    return (
        <div className="relative">
            <button
                onClick={() => setOpen((v) => !v)}
                className="w-full rounded-xl border border-white/8 bg-white/4 py-2.5 pl-11 pr-9 text-left text-sm outline-none transition hover:border-primary-500/30 focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20"
            >
                {value || 'Select…'}
            </button>
            <ChevronBtn open={open} />
            <AnimatePresence>
                {open && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            className="absolute z-50 mt-2 max-h-56 w-full overflow-y-auto rounded-xl border border-white/8 bg-ink-800 p-1.5 shadow-float scrollbar-thin"
                        >
                            {options.map((o, i) => {
                                const val = rawValues ? rawValues[i] : o;
                                return (
                                    <button
                                        key={o}
                                        onClick={() => { onChange(val); setOpen(false); }}
                                        className={cn(
                                            'flex w-full items-center rounded-lg px-3 py-2 text-left text-sm transition-colors',
                                            val === value ? 'bg-primary-500/15 text-primary-300' : 'text-muted hover:bg-white/5 hover:text-neutralText',
                                        )}
                                    >
                                        {o}
                                    </button>
                                );
                            })}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}

function ChevronBtn({ open }: { open: boolean }) {
    return (
        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted">
            <svg className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m6 9 6 6 6-6" />
            </svg>
        </span>
    );
}
