import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Wrench,
    Truck,
    Calendar,
    DollarSign,
    User,
    CheckCircle2,
    Clock,
    Loader,
    Plus,
    XCircle,
} from 'lucide-react';
import { Button, Card } from '../ui';
import { cn, formatCurrency } from '../../lib/tokens';
import { useStore } from '../../lib/store';
import { useRole } from '../../lib/roleContext';
import { hasFullAccess } from '../../lib/rbac';
import type { MaintenanceLog } from '../../lib/data';

const STATUS_META: Record<string, { label: string; tone: string; icon: typeof Clock }> = {
    scheduled: { label: 'Scheduled', tone: 'info', icon: Clock },
    in_progress: { label: 'In Progress', tone: 'warning', icon: Loader },
    completed: { label: 'Completed', tone: 'success', icon: CheckCircle2 },
};

const TONE_PILL: Record<string, string> = {
    info: 'bg-primary-500/15 text-primary-300 border-primary-500/30',
    warning: 'bg-tertiary-500/15 text-tertiary-300 border-tertiary-500/30',
    success: 'bg-secondary-500/15 text-secondary-300 border-secondary-500/30',
};

export function MaintenanceView() {
    const { state, dispatch } = useStore();
    const role = useRole();
    const canEdit = hasFullAccess(role, 'maintenance');
    const [vehicle, setVehicle] = useState(state.vehicles[0]?.regNo ?? '');
    const [serviceType, setServiceType] = useState('Oil Change');
    const [cost, setCost] = useState('');
    const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
    const [technician, setTechnician] = useState('A. Mendez');
    const [logStatus, setLogStatus] = useState<MaintenanceLog['status']>('scheduled');
    const [error, setError] = useState('');

    function handleAdd() {
        if (!vehicle || !cost) {
            setError('Vehicle and cost are required.');
            return;
        }
        const newLog: MaintenanceLog = {
            id: `m${Date.now()}`,
            vehicleReg: vehicle,
            serviceType,
            cost: Number(cost),
            logDate,
            status: logStatus,
            technician,
        };
        dispatch({ type: 'ADD_MAINTENANCE_LOG', payload: newLog });
        setCost(''); setError('');
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-1">
                <h1 className="font-display text-2xl font-extrabold tracking-tight">Maintenance Logs</h1>
                <p className="text-sm text-muted">Record service entries and track active repairs.</p>
            </div>

            <div className={cn('grid gap-6', canEdit ? 'lg:grid-cols-5' : 'lg:grid-cols-1')}>
                {/* Left — log entry form */}
                {canEdit && <Card className="lg:col-span-2">
                    <div className="mb-5 flex items-center gap-2.5">
                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-tertiary-500/15 text-tertiary-400">
                            <Wrench className="h-4.5 w-4.5" />
                        </div>
                        <div>
                            <h2 className="font-display text-sm font-bold">New Service Log</h2>
                            <p className="text-xs text-muted">Record a maintenance entry</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <FormField label="Vehicle" icon={<Truck className="h-4 w-4" />}>
                            <select value={vehicle} onChange={(e) => setVehicle(e.target.value)} className={inputCls}>
                                {state.vehicles.map((v) => (
                                    <option key={v.id} value={v.regNo}>{v.regNo} · {v.name}</option>
                                ))}
                            </select>
                        </FormField>
                        <FormField label="Service Type" icon={<Wrench className="h-4 w-4" />}>
                            <select value={serviceType} onChange={(e) => setServiceType(e.target.value)} className={inputCls}>
                                {['Oil Change', 'Brake Overhaul', 'Tire Rotation', 'Engine Diagnostics', 'Transmission Check', 'Bodywork Repair'].map((s) => (
                                    <option key={s}>{s}</option>
                                ))}
                            </select>
                        </FormField>
                        <FormField label="Status" icon={<Clock className="h-4 w-4" />}>
                            <select value={logStatus} onChange={(e) => setLogStatus(e.target.value as MaintenanceLog['status'])} className={inputCls}>
                                <option value="scheduled">Scheduled</option>
                                <option value="in_progress">In Progress (sets vehicle → In Shop)</option>
                                <option value="completed">Completed</option>
                            </select>
                        </FormField>
                        <FormField label="Repair Cost ($)" icon={<DollarSign className="h-4 w-4" />}>
                            <input type="number" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="0" className={`${inputCls} no-spinner`} />
                        </FormField>
                        <FormField label="Log Date" icon={<Calendar className="h-4 w-4" />}>
                            <input type="date" value={logDate} onChange={(e) => setLogDate(e.target.value)} className={inputCls} />
                        </FormField>
                        <FormField label="Assigned Technician" icon={<User className="h-4 w-4" />}>
                            <select value={technician} onChange={(e) => setTechnician(e.target.value)} className={inputCls}>
                                {['A. Mendez', 'J. Park', 'R. Cole'].map((t) => (
                                    <option key={t}>{t}</option>
                                ))}
                            </select>
                        </FormField>
                        {logStatus === 'in_progress' && (
                            <div className="rounded-xl border border-tertiary-500/20 bg-tertiary-500/10 p-3 text-xs text-tertiary-300">
                                <Wrench className="mb-1 h-4 w-4" />
                                Setting status to "In Progress" will automatically change the vehicle status to <strong>In Shop</strong>.
                            </div>
                        )}
                        {error && <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-300">{error}</div>}
                        <Button className="w-full" leftIcon={<Plus className="h-4 w-4" />} onClick={handleAdd}>
                            Log Service Entry
                        </Button>
                    </div>
                </Card>}

                {/* Right — service logs status grid */}
                <Card className={cn(canEdit ? 'lg:col-span-3' : 'lg:col-span-1')}>
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="font-display text-sm font-bold">Service Logs ({state.maintenanceLogs.length})</h2>
                        <div className="flex items-center gap-2">
                            {Object.entries(STATUS_META).map(([k, m]) => (
                                <span key={k} className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium', TONE_PILL[m.tone])}>
                                    <m.icon className={cn('h-2.5 w-2.5', k === 'in_progress' && 'animate-spin')} />
                                    {m.label}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <AnimatePresence initial={false}>
                            {state.maintenanceLogs.map((log, i) => {
                                const meta = STATUS_META[log.status];
                                return (
                                    <motion.div
                                        key={log.id}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ delay: i * 0.03 }}
                                        className={cn(
                                            'rounded-xl border p-4',
                                            log.status === 'in_progress'
                                                ? 'border-tertiary-500/20 bg-tertiary-500/5'
                                                : log.status === 'scheduled'
                                                    ? 'border-primary-500/20 bg-primary-500/5'
                                                    : 'border-white/6 bg-white/3',
                                        )}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <div className="font-mono text-xs text-primary-400">{log.vehicleReg}</div>
                                                <h3 className="mt-1 text-sm font-semibold">{log.serviceType}</h3>
                                            </div>
                                            <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium', TONE_PILL[meta.tone])}>
                                                <meta.icon className={cn('h-2.5 w-2.5', log.status === 'in_progress' && 'animate-spin')} />
                                                {meta.label}
                                            </span>
                                        </div>
                                        <div className="mt-3 space-y-1.5 text-xs text-muted">
                                            <div className="flex justify-between"><span>Cost</span><span className="font-semibold text-neutralText">{formatCurrency(log.cost)}</span></div>
                                            <div className="flex justify-between"><span>Date</span><span className="text-neutralText">{log.logDate}</span></div>
                                            <div className="flex justify-between"><span>Technician</span><span className="text-neutralText">{log.technician}</span></div>
                                        </div>
                                        {/* Status transition actions */}
                                        {canEdit && log.status !== 'completed' && (
                                            <div className="mt-3 flex gap-2">
                                                {log.status === 'scheduled' && (
                                                    <button
                                                        onClick={() => dispatch({ type: 'UPDATE_MAINTENANCE_STATUS', payload: { id: log.id, status: 'in_progress' } })}
                                                        className="flex items-center gap-1 rounded-lg border border-tertiary-500/30 bg-tertiary-500/10 px-2.5 py-1 text-[11px] font-semibold text-tertiary-300 transition hover:bg-tertiary-500/20"
                                                    >
                                                        <Loader className="h-3 w-3" /> Start Work
                                                    </button>
                                                )}
                                                {log.status === 'in_progress' && (
                                                    <button
                                                        onClick={() => dispatch({ type: 'UPDATE_MAINTENANCE_STATUS', payload: { id: log.id, status: 'completed' } })}
                                                        className="flex items-center gap-1 rounded-lg border border-secondary-500/30 bg-secondary-500/10 px-2.5 py-1 text-[11px] font-semibold text-secondary-300 transition hover:bg-secondary-500/20"
                                                    >
                                                        <CheckCircle2 className="h-3 w-3" /> Mark Complete
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => dispatch({ type: 'UPDATE_MAINTENANCE_STATUS', payload: { id: log.id, status: 'completed' } })}
                                                    className="ml-auto rounded-lg border border-white/8 p-1 text-muted transition hover:bg-white/5"
                                                    title="Close log"
                                                >
                                                    <XCircle className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        )}
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                        {state.maintenanceLogs.length === 0 && (
                            <div className="col-span-2 flex flex-col items-center justify-center py-16 text-center">
                                <Wrench className="h-8 w-8 text-muted" />
                                <p className="mt-3 text-sm font-semibold">No maintenance logs</p>
                                <p className="mt-1 text-xs text-muted">Add the first service entry using the form.</p>
                            </div>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}

const inputCls =
    'w-full rounded-xl border border-white/8 bg-white/4 py-2.5 pl-11 pr-4 text-sm outline-none transition focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20 bg-transparent';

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
