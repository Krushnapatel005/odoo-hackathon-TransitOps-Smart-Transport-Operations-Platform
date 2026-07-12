import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Settings,
    Building2,
    Coins,
    Ruler,
    ShieldCheck,
    Check,
    Eye,
    Minus,
    Save,
} from 'lucide-react';
import { Button, Card, Pill } from '../ui';
import { cn, ROLES, type Role } from '../../lib/tokens';
import { PERMISSION_MATRIX } from '../../lib/data';

const PERMISSION_META = {
    full: { label: 'Full Access', icon: Check, cls: 'bg-secondary-500/15 text-secondary-300 border-secondary-500/30' },
    view: { label: 'View Only', icon: Eye, cls: 'bg-primary-500/15 text-primary-300 border-primary-500/30' },
    disabled: { label: 'Disabled', icon: Minus, cls: 'bg-red-500/15 text-red-300 border-red-500/30' },
} as const;

const MODULES = Object.keys(PERMISSION_MATRIX['Fleet Manager']);

const ROLE_COLORS: Record<Role, string> = {
    'Fleet Manager': 'text-primary-400',
    Dispatcher: 'text-secondary-400',
    'Safety Officer': 'text-tertiary-400',
    'Financial Analyst': 'text-primary-300',
};

export function SettingsView() {
    const [depot, setDepot] = useState('Northgate Depot');
    const [currency, setCurrency] = useState('USD ($)');
    const [units, setUnits] = useState('Kilometers (km)');

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-1">
                <h1 className="font-display text-2xl font-extrabold tracking-tight">Global System Settings</h1>
                <p className="text-sm text-muted">General configurations and role-based access control matrix.</p>
            </div>

            {/* General config */}
            <Card>
                <div className="mb-5 flex items-center gap-2.5">
                    <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary-500/15 text-primary-400">
                        <Settings className="h-4.5 w-4.5" />
                    </div>
                    <div>
                        <h2 className="font-display text-base font-bold">General Configuration</h2>
                        <p className="text-xs text-muted">Manage depot, currency and distance preferences</p>
                    </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    <FormField label="Depot Name" icon={<Building2 className="h-4 w-4" />}>
                        <input value={depot} onChange={(e) => setDepot(e.target.value)} className={inputCls} />
                    </FormField>
                    <FormField label="Local Currency" icon={<Coins className="h-4 w-4" />}>
                        <select value={currency} onChange={(e) => setCurrency(e.target.value)} className={inputCls}>
                            {['USD ($)', 'EUR (€)', 'GBP (£)', 'INR (₹)', 'JPY (¥)'].map((c) => (
                                <option key={c}>{c}</option>
                            ))}
                        </select>
                    </FormField>
                    <FormField label="Distance Units" icon={<Ruler className="h-4 w-4" />}>
                        <select value={units} onChange={(e) => setUnits(e.target.value)} className={inputCls}>
                            {['Kilometers (km)', 'Miles (mi)'].map((u) => (
                                <option key={u}>{u}</option>
                            ))}
                        </select>
                    </FormField>
                </div>

                <div className="mt-5 flex justify-end">
                    <Button leftIcon={<Save className="h-4 w-4" />}>Save Changes</Button>
                </div>
            </Card>

            {/* Permission matrix */}
            <Card className="!p-0">
                <div className="flex items-center justify-between border-b border-white/6 px-5 py-4">
                    <div className="flex items-center gap-2.5">
                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-secondary-500/15 text-secondary-400">
                            <ShieldCheck className="h-4.5 w-4.5" />
                        </div>
                        <div>
                            <h2 className="font-display text-base font-bold">Role Access Matrix</h2>
                            <p className="text-xs text-muted">Permission mapping across roles and modules</p>
                        </div>
                    </div>
                    <Pill tone="brand">RBAC</Pill>
                </div>

                {/* Desktop matrix table */}
                <div className="hidden overflow-x-auto scrollbar-thin lg:block">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-white/6 text-left text-xs text-muted">
                                <th className="px-5 py-3.5 font-semibold">Module</th>
                                {ROLES.map((r) => (
                                    <th key={r} className="px-3 py-3.5 text-center font-semibold">
                                        <span className={cn('text-xs', ROLE_COLORS[r])}>{r}</span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {MODULES.map((mod, i) => (
                                <motion.tr
                                    key={mod}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: i * 0.04 }}
                                    className="border-b border-white/4 last:border-0 hover:bg-white/3"
                                >
                                    <td className="px-5 py-3.5 text-sm font-semibold">{mod}</td>
                                    {ROLES.map((r) => {
                                        const access = PERMISSION_MATRIX[r][mod];
                                        const meta = PERMISSION_META[access];
                                        return (
                                            <td key={r} className="px-3 py-3.5 text-center">
                                                <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium', meta.cls)}>
                                                    <meta.icon className="h-3 w-3" />
                                                    {meta.label}
                                                </span>
                                            </td>
                                        );
                                    })}
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile matrix cards */}
                <div className="space-y-4 p-4 lg:hidden">
                    {ROLES.map((r) => (
                        <div key={r} className="rounded-xl border border-white/6 bg-white/3 p-4">
                            <h3 className={cn('mb-3 text-sm font-bold', ROLE_COLORS[r])}>{r}</h3>
                            <div className="space-y-2">
                                {MODULES.map((mod) => {
                                    const access = PERMISSION_MATRIX[r][mod];
                                    const meta = PERMISSION_META[access];
                                    return (
                                        <div key={mod} className="flex items-center justify-between text-xs">
                                            <span className="text-muted">{mod}</span>
                                            <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium', meta.cls)}>
                                                <meta.icon className="h-2.5 w-2.5" />
                                                {meta.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="border-t border-white/6 px-5 py-4">
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
                        {Object.values(PERMISSION_META).map((m) => (
                            <span key={m.label} className="flex items-center gap-1.5">
                                <span className={cn('inline-flex items-center justify-center rounded-full border px-1.5 py-0.5 text-[10px] font-medium', m.cls)}>
                                    <m.icon className="h-2.5 w-2.5" />
                                </span>
                                {m.label}
                            </span>
                        ))}
                    </div>
                </div>
            </Card>
        </div>
    );
}

const inputCls =
    'w-full rounded-xl border border-white/8 bg-ink-850 py-2.5 pl-11 pr-4 text-sm text-neutralText placeholder:text-muted/70 outline-none transition appearance-none focus:border-primary-500/50 focus:bg-ink-800 focus:ring-2 focus:ring-primary-500/20';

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
