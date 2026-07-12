import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Search,
    X,
    Star,
    ShieldAlert,
    Phone,
    Truck,
    Car,
    Caravan as VanIcon,
    CheckCircle2,
    Trash2,
    ShieldOff,
} from 'lucide-react';
import { Button, Card, StatusBadge } from '../ui';
import { ProgressBar } from '../motion';
import { cn, VEHICLE_TYPES, type VehicleType } from '../../lib/tokens';
import { useStore } from '../../lib/store';
import { useRole } from '../../lib/roleContext';
import { hasFullAccess } from '../../lib/rbac';
import type { Driver } from '../../lib/data';

const TYPE_ICON: Record<VehicleType, typeof Truck> = {
    Truck,
    'Mini Van': Car,
    Van: VanIcon,
};

export function DriversView() {
    const { state, dispatch } = useStore();
    const role = useRole();
    const canEdit = hasFullAccess(role, 'drivers');
    const [search, setSearch] = useState('');
    const [addOpen, setAddOpen] = useState(false);

    const filtered = useMemo(() => {
        return state.drivers.filter((d) =>
            !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.licenseNo.toLowerCase().includes(search.toLowerCase()),
        );
    }, [state.drivers, search]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-1">
                <h1 className="font-display text-2xl font-extrabold tracking-tight">Drivers & Safety Profiles</h1>
                <p className="text-sm text-muted">Operational roster with license, safety ratings and status.</p>
            </div>

            <Card className="!p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search driver name or license…"
                            className="w-full rounded-xl border border-white/8 bg-ink-850 py-2.5 pl-11 pr-4 text-sm text-neutralText placeholder:text-muted/70 outline-none transition appearance-none focus:border-primary-500/50 focus:bg-ink-800 focus:ring-2 focus:ring-primary-500/20"
                        />
                    </div>
                    {canEdit && (
                        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
                            Add Driver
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
                                {['Driver', 'License No.', 'Category', 'Expiry', 'Contact', 'Completion Rate', 'Safety', 'Status', ...(canEdit ? ['Actions'] : [])].map((h) => (
                                    <th key={h} className="px-5 py-3.5 font-semibold">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((d) => (
                                <DriverRow key={d.id} d={d} dispatch={dispatch} canEdit={canEdit} />
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Mobile cards */}
            <div className="space-y-3 lg:hidden">
                {filtered.map((d) => (
                    <DriverCard key={d.id} d={d} dispatch={dispatch} canEdit={canEdit} />
                ))}
            </div>

            {canEdit && <AddDriverDrawer open={addOpen} onClose={() => setAddOpen(false)} dispatch={dispatch} drivers={state.drivers} />}
        </div>
    );
}

function DriverRow({ d, dispatch, canEdit }: { d: Driver; dispatch: ReturnType<typeof useStore>['dispatch']; canEdit: boolean }) {
    const Icon = TYPE_ICON[d.vehicleCategory];
    const isSuspended = d.status === 'suspended';
    const isOnTrip = d.status === 'on_trip';
    return (
        <motion.tr
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={cn('border-b border-white/4 last:border-0 transition-colors hover:bg-white/3', isSuspended && 'bg-tertiary-500/5')}
        >
            <td className="px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                    <div
                        className="grid h-9 w-9 place-items-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: `hsl(${d.avatarHue} 70% 45%)` }}
                    >
                        {d.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div>
                        <div className="text-sm font-semibold">{d.name}</div>
                        {isSuspended && (
                            <div className="flex items-center gap-1 text-[11px] text-tertiary-400">
                                <ShieldAlert className="h-3 w-3" /> Suspended
                            </div>
                        )}
                    </div>
                </div>
            </td>
            <td className="px-5 py-3.5 font-mono text-xs text-primary-400">{d.licenseNo}</td>
            <td className="px-5 py-3.5">
                <span className="flex items-center gap-1.5 text-xs">
                    <Icon className="h-3.5 w-3.5 text-muted" /> {d.vehicleCategory}
                </span>
            </td>
            <td className="px-5 py-3.5 text-xs text-muted">{d.expiryDate}</td>
            <td className="px-5 py-3.5 text-xs text-muted">{d.contact}</td>
            <td className="px-5 py-3.5">
                <div className="w-28">
                    <div className="mb-1 flex justify-between text-xs">
                        <span className="font-semibold">{d.tripCompletionRate}%</span>
                    </div>
                    <ProgressBar value={d.tripCompletionRate} tone={d.tripCompletionRate >= 90 ? 'bg-secondary-500' : 'bg-tertiary-500'} height="h-1.5" />
                </div>
            </td>
            <td className="px-5 py-3.5">
                <div className="flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-tertiary-400 text-tertiary-400" />
                    <span className="text-xs font-semibold">{d.safetyRating.toFixed(1)}</span>
                </div>
            </td>
            <td className="px-5 py-3.5"><StatusBadge status={d.status} size="sm" /></td>
            {canEdit && (
                <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5">
                        {isSuspended ? (
                            <button
                                onClick={() => dispatch({ type: 'UPDATE_DRIVER_STATUS', payload: { id: d.id, status: 'off_duty' } })}
                                title="Reinstate Driver"
                                className="rounded-lg border border-secondary-500/30 bg-secondary-500/10 p-1.5 text-secondary-400 transition hover:bg-secondary-500/20"
                            >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                            </button>
                        ) : !isOnTrip ? (
                            <button
                                onClick={() => dispatch({ type: 'UPDATE_DRIVER_STATUS', payload: { id: d.id, status: 'suspended' } })}
                                title="Suspend Driver"
                                className="rounded-lg border border-tertiary-500/20 bg-tertiary-500/10 p-1.5 text-tertiary-400 transition hover:bg-tertiary-500/20"
                            >
                                <ShieldOff className="h-3.5 w-3.5" />
                            </button>
                        ) : null}
                        {!isOnTrip && (
                            <button
                                onClick={() => dispatch({ type: 'DELETE_DRIVER', payload: { id: d.id } })}
                                title="Delete driver"
                                className="rounded-lg border border-red-500/20 bg-red-500/10 p-1.5 text-red-400 transition hover:bg-red-500/20"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>
                </td>
            )}
        </motion.tr>
    );
}

function DriverCard({ d, dispatch, canEdit }: { d: Driver; dispatch: ReturnType<typeof useStore>['dispatch']; canEdit: boolean }) {
    const isSuspended = d.status === 'suspended';
    const isOnTrip = d.status === 'on_trip';
    return (
        <Card className={cn(isSuspended && 'border-tertiary-500/20')}>
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                    <div
                        className="grid h-10 w-10 place-items-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: `hsl(${d.avatarHue} 70% 45%)` }}
                    >
                        {d.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div>
                        <div className="text-sm font-semibold">{d.name}</div>
                        <div className="font-mono text-xs text-primary-400">{d.licenseNo}</div>
                    </div>
                </div>
                <StatusBadge status={d.status} size="sm" />
            </div>
            {isSuspended && (
                <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-tertiary-500/10 px-3 py-2 text-[11px] text-tertiary-400">
                    <ShieldAlert className="h-3.5 w-3.5" /> Suspended — review required before reactivation
                </div>
            )}
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div><div className="text-muted">Category</div><div className="font-semibold">{d.vehicleCategory}</div></div>
                <div><div className="text-muted">Expiry</div><div className="font-semibold">{d.expiryDate}</div></div>
                <div><div className="text-muted">Contact</div><div className="flex items-center gap-1 font-semibold"><Phone className="h-3 w-3 text-muted" /> {d.contact}</div></div>
                <div><div className="text-muted">Safety</div><div className="flex items-center gap-1 font-semibold"><Star className="h-3 w-3 fill-tertiary-400 text-tertiary-400" /> {d.safetyRating.toFixed(1)}</div></div>
                <div className="col-span-2">
                    <div className="mb-1 flex justify-between text-muted"><span>Completion Rate</span><span className="font-semibold text-neutralText">{d.tripCompletionRate}%</span></div>
                    <ProgressBar value={d.tripCompletionRate} tone={d.tripCompletionRate >= 90 ? 'bg-secondary-500' : 'bg-tertiary-500'} height="h-1.5" />
                </div>
            </div>
            {canEdit && !isOnTrip && (
                <div className="mt-4 flex gap-2">
                    {isSuspended ? (
                        <button
                            onClick={() => dispatch({ type: 'UPDATE_DRIVER_STATUS', payload: { id: d.id, status: 'off_duty' } })}
                            className="flex items-center gap-1.5 rounded-lg border border-secondary-500/30 bg-secondary-500/10 px-2.5 py-1.5 text-xs font-medium text-secondary-400"
                        >
                            <CheckCircle2 className="h-3 w-3" /> Reinstate
                        </button>
                    ) : (
                        <button
                            onClick={() => dispatch({ type: 'UPDATE_DRIVER_STATUS', payload: { id: d.id, status: 'suspended' } })}
                            className="flex items-center gap-1.5 rounded-lg border border-tertiary-500/20 bg-tertiary-500/10 px-2.5 py-1.5 text-xs font-medium text-tertiary-400"
                        >
                            <ShieldOff className="h-3 w-3" /> Suspend
                        </button>
                    )}
                </div>
            )}
        </Card>
    );
}

const inputCls =
    'w-full rounded-xl border border-white/8 bg-ink-850 px-4 py-2.5 text-sm text-neutralText placeholder:text-muted/70 outline-none transition appearance-none focus:border-primary-500/50 focus:bg-ink-800 focus:ring-2 focus:ring-primary-500/20';

function AddDriverDrawer({
    open,
    onClose,
    dispatch,
    drivers,
}: {
    open: boolean;
    onClose: () => void;
    dispatch: ReturnType<typeof useStore>['dispatch'];
    drivers: Driver[];
}) {
    const [name, setName] = useState('');
    const [licenseNo, setLicenseNo] = useState('');
    const [vehicleCategory, setVehicleCategory] = useState<VehicleType>('Truck');
    const [expiryDate, setExpiryDate] = useState('');
    const [contact, setContact] = useState('');
    const [error, setError] = useState('');

    function handleAdd() {
        if (!name.trim() || !licenseNo.trim() || !expiryDate) {
            setError('Name, license number, and expiry date are required.');
            return;
        }
        if (drivers.some((d) => d.licenseNo === licenseNo.trim())) {
            setError('License number already registered.');
            return;
        }
        dispatch({
            type: 'ADD_DRIVER',
            payload: {
                id: `d${Date.now()}`,
                name: name.trim(),
                licenseNo: licenseNo.trim().toUpperCase(),
                vehicleCategory,
                expiryDate,
                contact: contact.trim() || 'N/A',
                tripCompletionRate: 0,
                safetyRating: 4.0,
                status: 'off_duty',
                avatarHue: Math.floor(Math.random() * 360),
            },
        });
        setName(''); setLicenseNo(''); setExpiryDate(''); setContact(''); setError('');
        onClose();
    }

    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
                    <motion.div
                        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
                        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-white/8 bg-ink-850"
                    >
                        <div className="flex h-16 items-center justify-between border-b border-white/6 px-5">
                            <h3 className="font-display text-sm font-bold">Add Driver</h3>
                            <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-white/5"><X className="h-5 w-5" /></button>
                        </div>
                        <div className="flex-1 space-y-5 overflow-y-auto p-5 scrollbar-thin">
                            <FormField label="Full Name"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Rivera" className={inputCls} /></FormField>
                            <FormField label="License No."><input value={licenseNo} onChange={(e) => setLicenseNo(e.target.value)} placeholder="DL-000000" className={inputCls} /></FormField>
                            <FormField label="Vehicle Category">
                                <div className="grid grid-cols-3 gap-2">
                                    {VEHICLE_TYPES.map((t) => {
                                        const Icon = TYPE_ICON[t];
                                        return (
                                            <button key={t} onClick={() => setVehicleCategory(t)} className={cn('flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs transition', vehicleCategory === t ? 'border-primary-500/50 bg-primary-500/15 text-primary-300' : 'border-white/8 bg-white/4 text-muted hover:border-primary-500/30')}>
                                                <Icon className="h-5 w-5" />{t}
                                            </button>
                                        );
                                    })}
                                </div>
                            </FormField>
                            <FormField label="License Expiry"><input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} className={inputCls} /></FormField>
                            <FormField label="Contact"><input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="+1 415 555 0000" className={inputCls} /></FormField>
                            <div className="rounded-xl border border-tertiary-500/20 bg-tertiary-500/8 p-3 text-xs text-tertiary-300">
                                <ShieldAlert className="mb-1 h-4 w-4" />
                                New drivers start with a 4.0 safety rating and Off Duty status.
                            </div>
                            {error && <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-300">{error}</div>}
                        </div>
                        <div className="flex gap-3 border-t border-white/6 p-5">
                            <Button variant="ghost" className="flex-1" onClick={onClose}>Cancel</Button>
                            <Button className="flex-1" onClick={handleAdd}>Add Driver</Button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-neutralText/90">{label}</label>
            {children}
        </div>
    );
}
