import { motion } from 'framer-motion';
import { AnimatedNumber, ProgressRing, ProgressBar } from '../motion';
import { Card, Pill } from '../ui';
import { cn, TONE_CLASSES } from '../../lib/tokens';
import { useStore, useDashboardMetrics } from '../../lib/store';
import {
    Truck,
    CheckCircle2,
    Wrench,
    Route,
    Clock,
    Users,
    ArrowUpRight,
    ArrowDownRight,
    MapPin,
} from 'lucide-react';

const TONE_STYLE: Record<string, { bg: string; text: string }> = {
    primary: { bg: 'bg-primary-500/15', text: 'text-primary-400' },
    secondary: { bg: 'bg-secondary-500/15', text: 'text-secondary-400' },
    tertiary: { bg: 'bg-tertiary-500/15', text: 'text-tertiary-400' },
};

export function DashboardView() {
    const { state } = useStore();
    const metrics = useDashboardMetrics(state);

    const METRIC_CARDS = [
        { label: 'Active Vehicles', value: metrics.activeVehicles, icon: Truck, tone: 'primary', delta: `${metrics.activeVehicles}`, up: metrics.activeVehicles > 0 },
        { label: 'Available Vehicles', value: metrics.availableVehicles, icon: CheckCircle2, tone: 'secondary', delta: `${metrics.availableVehicles}`, up: metrics.availableVehicles > 0 },
        { label: 'In Maintenance', value: metrics.inMaintenance, icon: Wrench, tone: 'tertiary', delta: `${metrics.inMaintenance}`, up: false },
        { label: 'Active Trips', value: metrics.activeTrips, icon: Route, tone: 'primary', delta: `${metrics.activeTrips}`, up: metrics.activeTrips > 0 },
        { label: 'Pending Trips', value: metrics.pendingTrips, icon: Clock, tone: 'tertiary', delta: `${metrics.pendingTrips}`, up: false },
        { label: 'Drivers on Duty', value: metrics.driversOnDuty, icon: Users, tone: 'secondary', delta: `${metrics.driversOnDuty}`, up: metrics.driversOnDuty > 0 },
    ];

    // Compute live vehicle status distribution
    const total = state.vehicles.length;
    const statusGroups = [
        { label: 'On Trip', statuses: ['on_trip', 'dispatched'], tone: 'info' as const },
        { label: 'Available', statuses: ['available'], tone: 'success' as const },
        { label: 'In Shop', statuses: ['in_shop'], tone: 'warning' as const },
        { label: 'Off Duty', statuses: ['off_duty'], tone: 'neutral' as const },
        { label: 'Retired', statuses: ['retired'], tone: 'danger' as const },
    ].map((g) => ({
        ...g,
        value: total > 0 ? Math.round((state.vehicles.filter((v) => g.statuses.includes(v.status)).length / total) * 100) : 0,
    }));

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-1">
                <h1 className="font-display text-2xl font-extrabold tracking-tight">Executive Analytics</h1>
                <p className="text-sm text-muted">High-level telemetry across your fleet, trips and drivers.</p>
            </div>

            {/* Metric cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {METRIC_CARDS.map((m, i) => {
                    const s = TONE_STYLE[m.tone];
                    return (
                        <motion.div
                            key={m.label}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: i * 0.05 }}
                        >
                            <Card hover className="relative overflow-hidden">
                                <div className="flex items-start justify-between">
                                    <div className={cn('grid h-10 w-10 place-items-center rounded-xl', s.bg, s.text)}>
                                        <m.icon className="h-5 w-5" />
                                    </div>
                                    <span
                                        className={cn(
                                            'flex items-center gap-0.5 text-xs font-semibold',
                                            m.up ? 'text-secondary-400' : 'text-muted',
                                        )}
                                    >
                                        {m.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                                        {m.delta}
                                    </span>
                                </div>
                                <div className="mt-4 font-display text-3xl font-extrabold">
                                    <AnimatedNumber value={m.value} />
                                </div>
                                <div className="mt-1 text-xs text-muted">{m.label}</div>
                            </Card>
                        </motion.div>
                    );
                })}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Recent trips */}
                <Card className="lg:col-span-2">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-display text-base font-bold">Recent Trips</h2>
                        <Pill tone="brand">Live board</Pill>
                    </div>
                    <div className="overflow-x-auto scrollbar-thin">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-white/6 text-left text-xs text-muted">
                                    <th className="pb-3 pr-4 font-semibold">Ref</th>
                                    <th className="pb-3 pr-4 font-semibold">Route</th>
                                    <th className="pb-3 pr-4 font-semibold">Vehicle</th>
                                    <th className="pb-3 pr-4 font-semibold">Driver</th>
                                    <th className="pb-3 pr-4 font-semibold">Progress</th>
                                    <th className="pb-3 font-semibold text-right">ETA</th>
                                </tr>
                            </thead>
                            <tbody>
                                {state.trips.slice(0, 6).map((t) => (
                                    <tr key={t.id} className="border-b border-white/4 last:border-0">
                                        <td className="py-3.5 pr-4 font-mono text-xs text-primary-400">{t.ref}</td>
                                        <td className="py-3.5 pr-4">
                                            <div className="flex items-center gap-1.5 text-xs">
                                                <MapPin className="h-3 w-3 text-muted" />
                                                <span className="text-neutralText">{t.source}</span>
                                                <span className="text-muted">→</span>
                                                <span className="text-neutralText">{t.destination}</span>
                                            </div>
                                        </td>
                                        <td className="py-3.5 pr-4 text-xs text-muted">{t.vehicleReg}</td>
                                        <td className="py-3.5 pr-4 text-xs text-muted">{t.driverName}</td>
                                        <td className="py-3.5 pr-4">
                                            <ProgressBar value={t.progress} tone="bg-primary-500" height="h-1.5" showValue />
                                        </td>
                                        <td className="py-3.5 text-right text-xs font-semibold">{t.eta}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Vehicle status distribution + utilization */}
                <div className="space-y-6">
                    <Card>
                        <h2 className="mb-4 font-display text-base font-bold">Fleet Utilization</h2>
                        <div className="grid place-items-center">
                            <ProgressRing value={metrics.utilization} size={140} tone="#3B82F6" label="Utilized" />
                        </div>
                    </Card>

                    <Card>
                        <h2 className="mb-4 font-display text-base font-bold">Vehicle Status</h2>
                        <div className="space-y-3.5">
                            {statusGroups.map((row) => {
                                const tone = TONE_CLASSES[row.tone];
                                return (
                                    <div key={row.label}>
                                        <div className="mb-1.5 flex items-center justify-between text-xs">
                                            <span className="flex items-center gap-2 text-muted">
                                                <span className={cn('h-2 w-2 rounded-full', tone.dot)} />
                                                {row.label}
                                            </span>
                                            <span className="font-semibold">{row.value}%</span>
                                        </div>
                                        <ProgressBar value={row.value} tone={tone.bar} height="h-1.5" />
                                    </div>
                                );
                            })}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
