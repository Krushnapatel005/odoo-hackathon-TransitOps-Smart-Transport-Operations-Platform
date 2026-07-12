import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
    Fuel,
    Receipt,
    Truck,
    Calendar,
    DollarSign,
    Plus,
    MapPin,
    Ruler,
    Tag,
    Wallet,
    AlertCircle,
} from 'lucide-react';
import { Button, Card, Pill } from '../ui';
import { AnimatedNumber } from '../motion';
import { cn, formatCurrency } from '../../lib/tokens';
import { useStore } from '../../lib/store';
import { useRole } from '../../lib/roleContext';
import { hasFullAccess } from '../../lib/rbac';
import type { FuelLog, ExpenseLog } from '../../lib/data';

type Tab = 'fuel' | 'expenses';

export function FuelView() {
    const { state, dispatch } = useStore();
    const role = useRole();
    const canEdit = hasFullAccess(role, 'fuel');
    const [tab, setTab] = useState<Tab>('fuel');

    // Fuel form
    const [fuelVehicle, setFuelVehicle] = useState(state.vehicles[0]?.regNo ?? '');
    const [liters, setLiters] = useState('');
    const [fuelCost, setFuelCost] = useState('');
    const [fuelDate, setFuelDate] = useState(new Date().toISOString().split('T')[0]);
    const [station, setStation] = useState('FuelPro North');
    const [odometer, setOdometer] = useState('');

    // Expense form
    const [expVehicle, setExpVehicle] = useState(state.vehicles[0]?.regNo ?? '');
    const [category, setCategory] = useState<'Toll' | 'Misc'>('Toll');
    const [description, setDescription] = useState('');
    const [expCost, setExpCost] = useState('');
    const [expDate, setExpDate] = useState(new Date().toISOString().split('T')[0]);
    const [formError, setFormError] = useState('');

    const totalFuel = useMemo(() => state.fuelLogs.reduce((s, l) => s + l.cost, 0), [state.fuelLogs]);
    const totalExpense = useMemo(() => state.expenseLogs.reduce((s, e) => s + e.cost, 0), [state.expenseLogs]);
    const totalOps = totalFuel + totalExpense;

    function handleAddFuel() {
        if (!liters || !fuelCost) {
            setFormError('Liters and cost are required.');
            return;
        }
        const log: FuelLog = {
            id: `f${Date.now()}`,
            vehicleReg: fuelVehicle,
            liters: Number(liters),
            cost: Number(fuelCost),
            date: fuelDate,
            odometer: Number(odometer) || 0,
            station: station.trim() || 'Unknown Station',
        };
        dispatch({ type: 'ADD_FUEL_LOG', payload: log });
        setLiters(''); setFuelCost(''); setOdometer(''); setFormError('');
    }

    function handleAddExpense() {
        if (!description.trim() || !expCost) {
            setFormError('Description and cost are required.');
            return;
        }
        const log: ExpenseLog = {
            id: `e${Date.now()}`,
            category,
            description: description.trim(),
            cost: Number(expCost),
            date: expDate,
            vehicleReg: expVehicle,
        };
        dispatch({ type: 'ADD_EXPENSE_LOG', payload: log });
        setDescription(''); setExpCost(''); setFormError('');
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-1">
                <h1 className="font-display text-2xl font-extrabold tracking-tight">Fuel & Expense Ledger</h1>
                <p className="text-sm text-muted">Track fuel logs and other expenses with auto-computed operational cost.</p>
            </div>

            <div className={cn('grid gap-6', canEdit ? 'lg:grid-cols-5' : 'lg:grid-cols-1')}>
                {/* Left — log entry */}
                {canEdit && <Card className="lg:col-span-2">
                    <div className="mb-4 flex items-center gap-2.5">
                        <div className={cn('grid h-9 w-9 place-items-center rounded-xl', tab === 'fuel' ? 'bg-secondary-500/15 text-secondary-400' : 'bg-tertiary-500/15 text-tertiary-400')}>
                            {tab === 'fuel' ? <Fuel className="h-4.5 w-4.5" /> : <Receipt className="h-4.5 w-4.5" />}
                        </div>
                        <div>
                            <h2 className="font-display text-sm font-bold">New Log Entry</h2>
                            <p className="text-xs text-muted">Record a fuel or expense entry</p>
                        </div>
                    </div>

                    {/* Tab switch */}
                    <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-white/8 bg-white/4 p-1">
                        <TabBtn active={tab === 'fuel'} onClick={() => { setTab('fuel'); setFormError(''); }} icon={<Fuel className="h-3.5 w-3.5" />} label="Fuel Logs" />
                        <TabBtn active={tab === 'expenses'} onClick={() => { setTab('expenses'); setFormError(''); }} icon={<Receipt className="h-3.5 w-3.5" />} label="Other Expenses" />
                    </div>

                    <div className="space-y-4">
                        <FormField label="Vehicle" icon={<Truck className="h-4 w-4" />}>
                            <select
                                value={tab === 'fuel' ? fuelVehicle : expVehicle}
                                onChange={(e) => tab === 'fuel' ? setFuelVehicle(e.target.value) : setExpVehicle(e.target.value)}
                                className={inputCls}
                            >
                                {state.vehicles.map((v) => (
                                    <option key={v.id} value={v.regNo}>{v.regNo} · {v.name}</option>
                                ))}
                            </select>
                        </FormField>

                        {tab === 'fuel' ? (
                            <>
                                <FormField label="Liters" icon={<Fuel className="h-4 w-4" />}>
                                    <input type="number" value={liters} onChange={(e) => setLiters(e.target.value)} placeholder="0" className={inputCls} />
                                </FormField>
                                <FormField label="Cost ($)" icon={<DollarSign className="h-4 w-4" />}>
                                    <input type="number" value={fuelCost} onChange={(e) => setFuelCost(e.target.value)} placeholder="0" className={inputCls} />
                                </FormField>
                                <FormField label="Odometer (km)" icon={<Ruler className="h-4 w-4" />}>
                                    <input type="number" value={odometer} onChange={(e) => setOdometer(e.target.value)} placeholder="0" className={inputCls} />
                                </FormField>
                                <FormField label="Station" icon={<MapPin className="h-4 w-4" />}>
                                    <input value={station} onChange={(e) => setStation(e.target.value)} className={inputCls} />
                                </FormField>
                                <FormField label="Date" icon={<Calendar className="h-4 w-4" />}>
                                    <input type="date" value={fuelDate} onChange={(e) => setFuelDate(e.target.value)} className={inputCls} />
                                </FormField>
                            </>
                        ) : (
                            <>
                                <FormField label="Category" icon={<Tag className="h-4 w-4" />}>
                                    <select value={category} onChange={(e) => setCategory(e.target.value as 'Toll' | 'Misc')} className={inputCls}>
                                        <option>Toll</option>
                                        <option>Misc</option>
                                    </select>
                                </FormField>
                                <FormField label="Description" icon={<Receipt className="h-4 w-4" />}>
                                    <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Highway toll pass" className={inputCls} />
                                </FormField>
                                <FormField label="Cost ($)" icon={<DollarSign className="h-4 w-4" />}>
                                    <input type="number" value={expCost} onChange={(e) => setExpCost(e.target.value)} placeholder="0" className={inputCls} />
                                </FormField>
                                <FormField label="Date" icon={<Calendar className="h-4 w-4" />}>
                                    <input type="date" value={expDate} onChange={(e) => setExpDate(e.target.value)} className={inputCls} />
                                </FormField>
                            </>
                        )}

                        {formError && (
                            <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-300">
                                <AlertCircle className="h-4 w-4 shrink-0" /> {formError}
                            </div>
                        )}

                        <Button
                            className="w-full"
                            leftIcon={<Plus className="h-4 w-4" />}
                            onClick={tab === 'fuel' ? handleAddFuel : handleAddExpense}
                        >
                            Add {tab === 'fuel' ? 'Fuel Log' : 'Expense'}
                        </Button>
                    </div>
                </Card>}

                {/* Right — ledger table + total banner */}
                <div className={cn('space-y-6', canEdit ? 'lg:col-span-3' : 'lg:col-span-1')}>
                    <Card className="!p-0">
                        <div className="flex items-center justify-between border-b border-white/6 px-5 py-4">
                            <h2 className="font-display text-sm font-bold">{tab === 'fuel' ? 'Fuel Logs' : 'Other Expenses'}</h2>
                            <Pill tone="brand">{tab === 'fuel' ? state.fuelLogs.length : state.expenseLogs.length} entries</Pill>
                        </div>
                        <div className="overflow-x-auto scrollbar-thin">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-white/6 text-left text-xs text-muted">
                                        {tab === 'fuel'
                                            ? ['Vehicle', 'Liters', 'Cost', 'Odometer', 'Station', 'Date'].map((h) => (
                                                <th key={h} className="px-5 py-3 font-semibold">{h}</th>
                                            ))
                                            : ['Category', 'Description', 'Vehicle', 'Cost', 'Date'].map((h) => (
                                                <th key={h} className="px-5 py-3 font-semibold">{h}</th>
                                            ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {tab === 'fuel'
                                        ? state.fuelLogs.map((l) => (
                                            <tr key={l.id} className="border-b border-white/4 last:border-0 hover:bg-white/3">
                                                <td className="px-5 py-3 font-mono text-xs text-primary-400">{l.vehicleReg}</td>
                                                <td className="px-5 py-3 text-xs">{l.liters} L</td>
                                                <td className="px-5 py-3 text-xs font-semibold">{formatCurrency(l.cost)}</td>
                                                <td className="px-5 py-3 text-xs text-muted">{l.odometer.toLocaleString()} km</td>
                                                <td className="px-5 py-3 text-xs text-muted">{l.station}</td>
                                                <td className="px-5 py-3 text-xs text-muted">{l.date}</td>
                                            </tr>
                                        ))
                                        : state.expenseLogs.map((e) => (
                                            <tr key={e.id} className="border-b border-white/4 last:border-0 hover:bg-white/3">
                                                <td className="px-5 py-3">
                                                    <Pill tone={e.category === 'Toll' ? 'info' : 'neutral'}>{e.category}</Pill>
                                                </td>
                                                <td className="px-5 py-3 text-xs">{e.description}</td>
                                                <td className="px-5 py-3 font-mono text-xs text-primary-400">{e.vehicleReg}</td>
                                                <td className="px-5 py-3 text-xs font-semibold">{formatCurrency(e.cost)}</td>
                                                <td className="px-5 py-3 text-xs text-muted">{e.date}</td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                        {((tab === 'fuel' && state.fuelLogs.length === 0) || (tab === 'expenses' && state.expenseLogs.length === 0)) && (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                {tab === 'fuel' ? <Fuel className="h-8 w-8 text-muted" /> : <Receipt className="h-8 w-8 text-muted" />}
                                <p className="mt-3 text-sm font-semibold">No entries yet</p>
                                <p className="mt-1 text-xs text-muted">Add your first log using the form.</p>
                            </div>
                        )}
                    </Card>

                    {/* Total operational cost banner */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="sticky bottom-4 z-10"
                    >
                        <Card glass className="!p-5 shadow-float">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="grid h-11 w-11 place-items-center rounded-xl gradient-primary shadow-glow-sm">
                                        <Wallet className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <div className="text-xs text-muted">Total Operational Cost</div>
                                        <div className="font-display text-2xl font-extrabold">
                                            <AnimatedNumber value={totalOps} prefix="$" />
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4 sm:gap-6">
                                    <div>
                                        <div className="text-xs text-muted">Fuel</div>
                                        <div className="text-sm font-bold text-secondary-400">{formatCurrency(totalFuel)}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-muted">Other</div>
                                        <div className="text-sm font-bold text-tertiary-400">{formatCurrency(totalExpense)}</div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}

const inputCls =
    'w-full rounded-xl border border-white/8 bg-white/4 py-2.5 pl-11 pr-4 text-sm outline-none transition focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20 bg-transparent';

function TabBtn({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                'flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition',
                active ? 'bg-primary-500/15 text-primary-300' : 'text-muted hover:text-neutralText',
            )}
        >
            {icon} {label}
        </button>
    );
}

function FormField({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-neutralText/90">{label}</label>
            <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">{icon}</span>
                {children}
            </div>
        </div>
    );
}
