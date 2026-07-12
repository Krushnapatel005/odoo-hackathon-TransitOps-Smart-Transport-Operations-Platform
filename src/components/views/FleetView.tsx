import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Boxes,
    Plus,
    Search,
    Truck,
    Caravan as VanIcon,
    Car,
    X,
    ChevronDown,
    Trash2,
    CheckCircle2,
    Wrench,
    BanIcon,
    RotateCcw,
} from 'lucide-react';
import { Button, Card, StatusBadge, Pill } from '../ui';
import { cn, VEHICLE_TYPES, VEHICLE_TYPE_META, formatCurrency, formatNumber, type VehicleType, type StatusKey } from '../../lib/tokens';
import { useStore } from '../../lib/store';
import { useRole } from '../../lib/roleContext';
import { hasFullAccess } from '../../lib/rbac';
import type { Vehicle } from '../../lib/data';

const TYPE_ICON: Record<VehicleType, typeof Truck> = {
    Truck,
    'Mini Van': Car,
    Van: VanIcon,
};

const STATUS_FILTERS: StatusKey[] = ['available', 'on_trip', 'dispatched', 'in_shop', 'off_duty', 'retired'];

// State machine transitions
const STATUS_TRANSITIONS: Partial<Record<StatusKey, { next: StatusKey; label: string; icon: typeof CheckCircle2 }[]>> = {
    available: [
        { next: 'off_duty', label: 'Set Off Duty', icon: BanIcon },
        { next: 'in_shop', label: 'Send to Shop', icon: Wrench },
        { next: 'retired', label: 'Retire', icon: BanIcon },
    ],
    off_duty: [
        { next: 'available', label: 'Make Available', icon: CheckCircle2 },
        { next: 'in_shop', label: 'Send to Shop', icon: Wrench },
    ],
    in_shop: [
        { next: 'available', label: 'Mark Ready', icon: CheckCircle2 },
    ],
    on_trip: [],
    dispatched: [],
    retired: [
        { next: 'available', label: 'Reactivate', icon: RotateCcw },
    ],
};

export function FleetView() {
    const { state, dispatch } = useStore();
    const role = useRole();
    const canEdit = hasFullAccess(role, 'fleet');
    const [typeFilter, setTypeFilter] = useState<VehicleType | 'all'>('all');
    const [statusFilter, setStatusFilter] = useState<StatusKey | 'all'>('all');
    const [search, setSearch] = useState('');
    const [addOpen, setAddOpen] = useState(false);

    const filtered = useMemo(() => {
        return state.vehicles.filter((v) => {
            if (typeFilter !== 'all' && v.type !== typeFilter) return false;
            if (statusFilter !== 'all' && v.status !== statusFilter) return false;
            if (search && !v.regNo.toLowerCase().includes(search.toLowerCase()) && !v.name.toLowerCase().includes(search.toLowerCase())) return false;
            return true;
        });
    }, [state.vehicles, typeFilter, statusFilter, search]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-1">
                <h1 className="font-display text-2xl font-extrabold tracking-tight">Vehicle Registry</h1>
                <p className="text-sm text-muted">Fleet inventory across Trucks, Mini Vans and Vans.</p>
            </div>

            {/* Action row */}
            <Card className="!p-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search registration or name…"
                            className="w-full rounded-xl border border-white/8 bg-ink-850 py-2.5 pl-11 pr-4 text-sm text-neutralText placeholder:text-muted/70 outline-none transition appearance-none focus:border-primary-500/50 focus:bg-ink-800 focus:ring-2 focus:ring-primary-500/20"
                        />
                    </div>
                    <FilterSelect
                        label="Type"
                        value={typeFilter}
                        onChange={(v) => setTypeFilter(v as VehicleType | 'all')}
                        options={[{ value: 'all', label: 'All Types' }, ...VEHICLE_TYPES.map((t) => ({ value: t, label: t }))]}
                    />
                    <FilterSelect
                        label="Status"
                        value={statusFilter}
                        onChange={(v) => setStatusFilter(v as StatusKey | 'all')}
                        options={[{ value: 'all', label: 'All Statuses' }, ...STATUS_FILTERS.map((s) => ({ value: s, label: s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()) }))]}
                    />
                    {canEdit && (
                        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
                            Add Vehicle
                        </Button>
                    )}
                </div>
            </Card>

            {/* Desktop table */}
            <Card className="hidden !p-0 lg:block">
                <div className="overflow-x-auto scrollbar-thin">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-white/6 text-left text-xs text-muted">
                                {['Reg. No.', 'Name / Model', 'Type', 'Capacity', 'Odometer', 'Acquisition Cost', 'Status', 'Actions'].map((h) => (
                                    <th key={h} className="px-5 py-3.5 font-semibold">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((v) => (
                                <VehicleRow key={v.id} v={v} dispatch={dispatch} canEdit={canEdit} />
                            ))}
                        </tbody>
                    </table>
                </div>
                {filtered.length === 0 && <EmptyState />}
            </Card>

            {/* Mobile cards */}
            <div className="space-y-3 lg:hidden">
                {filtered.map((v) => (
                    <VehicleCard key={v.id} v={v} dispatch={dispatch} canEdit={canEdit} />
                ))}
                {filtered.length === 0 && <EmptyState />}
            </div>

            <AddVehicleDrawer open={addOpen} onClose={() => setAddOpen(false)} dispatch={dispatch} vehicles={state.vehicles} />
        </div>
    );
}

function VehicleRow({ v, dispatch, canEdit }: { v: Vehicle; dispatch: ReturnType<typeof useStore>['dispatch']; canEdit: boolean }) {
    const Icon = TYPE_ICON[v.type];
    const transitions = STATUS_TRANSITIONS[v.status] ?? [];
    return (
        <motion.tr
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="border-b border-white/4 last:border-0 transition-colors hover:bg-white/3"
        >
            <td className="px-5 py-3.5 font-mono text-xs font-semibold text-primary-400">{v.regNo}</td>
            <td className="px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                    <div className="grid h-8 w-8 place-items-center rounded-lg bg-white/5 text-muted">
                        <Icon className="h-4 w-4" />
                    </div>
                    <div>
                        <div className="text-sm font-semibold">{v.name}</div>
                        <div className="text-xs text-muted">{v.model}</div>
                    </div>
                </div>
            </td>
            <td className="px-5 py-3.5"><Pill tone="neutral">{v.type}</Pill></td>
            <td className="px-5 py-3.5 text-xs text-muted">{formatNumber(v.capacity)} kg</td>
            <td className="px-5 py-3.5 text-xs text-muted">{formatNumber(v.odometer)} km</td>
            <td className="px-5 py-3.5 text-xs font-semibold">{formatCurrency(v.acquisitionCost)}</td>
            <td className="px-5 py-3.5"><StatusBadge status={v.status} size="sm" /></td>
            <td className="px-5 py-3.5">
                {canEdit && (
                <div className="flex items-center gap-1.5">
                    {transitions.map((t) => (
                        <button
                            key={t.next}
                            onClick={() => dispatch({ type: 'UPDATE_VEHICLE_STATUS', payload: { id: v.id, status: t.next } })}
                            title={t.label}
                            className="rounded-lg border border-white/8 bg-white/4 p-1.5 text-muted transition hover:border-primary-500/30 hover:text-neutralText"
                        >
                            <t.icon className="h-3.5 w-3.5" />
                        </button>
                    ))}
                    {v.status !== 'on_trip' && v.status !== 'dispatched' && (
                        <button
                            onClick={() => dispatch({ type: 'DELETE_VEHICLE', payload: { id: v.id } })}
                            title="Delete vehicle"
                            className="rounded-lg border border-red-500/20 bg-red-500/10 p-1.5 text-red-400 transition hover:bg-red-500/20"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>
                )}
            </td>
        </motion.tr>
    );
}

function VehicleCard({ v, dispatch, canEdit }: { v: Vehicle; dispatch: ReturnType<typeof useStore>['dispatch']; canEdit: boolean }) {
    const Icon = TYPE_ICON[v.type];
    const transitions = STATUS_TRANSITIONS[v.status] ?? [];
    return (
        <Card>
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-white/5 text-muted">
                        <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                        <div className="text-sm font-semibold">{v.name}</div>
                        <div className="font-mono text-xs text-primary-400">{v.regNo}</div>
                    </div>
                </div>
                <StatusBadge status={v.status} size="sm" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div><div className="text-muted">Model</div><div className="font-semibold">{v.model}</div></div>
                <div><div className="text-muted">Type</div><div className="font-semibold">{v.type}</div></div>
                <div><div className="text-muted">Capacity</div><div className="font-semibold">{formatNumber(v.capacity)} kg</div></div>
                <div><div className="text-muted">Odometer</div><div className="font-semibold">{formatNumber(v.odometer)} km</div></div>
                <div className="col-span-2"><div className="text-muted">Acquisition Cost</div><div className="font-semibold">{formatCurrency(v.acquisitionCost)}</div></div>
            </div>
            {canEdit && transitions.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {transitions.map((t) => (
                        <button
                            key={t.next}
                            onClick={() => dispatch({ type: 'UPDATE_VEHICLE_STATUS', payload: { id: v.id, status: t.next } })}
                            className="flex items-center gap-1.5 rounded-lg border border-white/8 bg-white/4 px-2.5 py-1.5 text-xs font-medium text-muted transition hover:border-primary-500/30 hover:text-neutralText"
                        >
                            <t.icon className="h-3 w-3" /> {t.label}
                        </button>
                    ))}
                </div>
            )}
        </Card>
    );
}

function FilterSelect({
    label,
    value,
    onChange,
    options,
}: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    options: { value: string; label: string }[];
}) {
    const [open, setOpen] = useState(false);
    const current = options.find((o) => o.value === value);
    return (
        <div className="relative">
            <button
                onClick={() => setOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/8 bg-white/4 px-3.5 py-2.5 text-sm transition hover:border-primary-500/30 lg:w-44"
            >
                <span className="flex flex-col items-start">
                    <span className="text-[10px] text-muted">{label}</span>
                    <span className="font-semibold">{current?.label}</span>
                </span>
                <ChevronDown className={cn('h-4 w-4 text-muted transition-transform', open && 'rotate-180')} />
            </button>
            <AnimatePresence>
                {open && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-xl border border-white/8 bg-ink-800 p-1.5 shadow-float"
                        >
                            {options.map((o) => (
                                <button
                                    key={o.value}
                                    onClick={() => { onChange(o.value); setOpen(false); }}
                                    className={cn(
                                        'flex w-full items-center rounded-lg px-3 py-2 text-left text-sm transition-colors',
                                        o.value === value ? 'bg-primary-500/15 text-primary-300' : 'text-muted hover:bg-white/5 hover:text-neutralText',
                                    )}
                                >
                                    {o.label}
                                </button>
                            ))}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-muted">
                <Boxes className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-sm font-semibold">No vehicles found</h3>
            <p className="mt-1 text-xs text-muted">Try adjusting filters or add a new vehicle.</p>
        </div>
    );
}

function AddVehicleDrawer({
    open,
    onClose,
    dispatch,
    vehicles,
}: {
    open: boolean;
    onClose: () => void;
    dispatch: ReturnType<typeof useStore>['dispatch'];
    vehicles: Vehicle[];
}) {
    const [type, setType] = useState<VehicleType>('Truck');
    const [regNo, setRegNo] = useState('');
    const [name, setName] = useState('');
    const [model, setModel] = useState('');
    const [odometer, setOdometer] = useState('');
    const [acquisitionCost, setAcquisitionCost] = useState('');
    const [error, setError] = useState('');

    function handleAdd() {
        if (!regNo.trim() || !name.trim() || !model.trim()) {
            setError('Registration, name, and model are required.');
            return;
        }
        if (vehicles.some((v) => v.regNo === regNo.trim())) {
            setError('Registration number already exists.');
            return;
        }
        dispatch({
            type: 'ADD_VEHICLE',
            payload: {
                id: `v${Date.now()}`,
                regNo: regNo.trim().toUpperCase(),
                name: name.trim(),
                model: model.trim(),
                type,
                capacity: VEHICLE_TYPE_META[type].capacity,
                odometer: Number(odometer) || 0,
                acquisitionCost: Number(acquisitionCost) || 0,
                status: 'available',
                utilization: 0,
                fuelEfficiency: 0,
            },
        });
        // Reset form
        setRegNo(''); setName(''); setModel(''); setOdometer(''); setAcquisitionCost(''); setError('');
        onClose();
    }

    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
                        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-white/8 bg-ink-850"
                    >
                        <div className="flex h-16 items-center justify-between border-b border-white/6 px-5">
                            <h3 className="font-display text-sm font-bold">Add Vehicle</h3>
                            <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-white/5">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="flex-1 space-y-5 overflow-y-auto p-5 scrollbar-thin">
                            <FormField label="Registration No.">
                                <input value={regNo} onChange={(e) => setRegNo(e.target.value)} placeholder="TO-4420" className={inputCls} />
                            </FormField>
                            <FormField label="Vehicle Name">
                                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Hauler Gamma" className={inputCls} />
                            </FormField>
                            <FormField label="Model">
                                <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Volvo FH16 2024" className={inputCls} />
                            </FormField>
                            <FormField label="Vehicle Type">
                                <div className="grid grid-cols-3 gap-2">
                                    {VEHICLE_TYPES.map((t) => {
                                        const Icon = TYPE_ICON[t];
                                        return (
                                            <button
                                                key={t}
                                                onClick={() => setType(t)}
                                                className={cn(
                                                    'flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs transition',
                                                    type === t
                                                        ? 'border-primary-500/50 bg-primary-500/15 text-primary-300'
                                                        : 'border-white/8 bg-white/4 text-muted hover:border-primary-500/30',
                                                )}
                                            >
                                                <Icon className="h-5 w-5" />
                                                {t}
                                            </button>
                                        );
                                    })}
                                </div>
                                <p className="mt-2 text-xs text-muted">Default capacity: {formatNumber(VEHICLE_TYPE_META[type].capacity)} kg</p>
                            </FormField>
                            <FormField label="Odometer (km)">
                                <input type="number" value={odometer} onChange={(e) => setOdometer(e.target.value)} placeholder="0" className={inputCls} />
                            </FormField>
                            <FormField label="Acquisition Cost ($)">
                                <input type="number" value={acquisitionCost} onChange={(e) => setAcquisitionCost(e.target.value)} placeholder="0" className={inputCls} />
                            </FormField>
                            {error && (
                                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-300">{error}</div>
                            )}
                        </div>
                        <div className="flex gap-3 border-t border-white/6 p-5">
                            <Button variant="ghost" className="flex-1" onClick={onClose}>Cancel</Button>
                            <Button className="flex-1" onClick={handleAdd}>Add Vehicle</Button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

const inputCls =
    'w-full rounded-xl border border-white/8 bg-ink-850 px-4 py-2.5 text-sm text-neutralText placeholder:text-muted/70 outline-none transition appearance-none focus:border-primary-500/50 focus:bg-ink-800 focus:ring-2 focus:ring-primary-500/20';

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-neutralText/90">{label}</label>
            {children}
        </div>
    );
}
