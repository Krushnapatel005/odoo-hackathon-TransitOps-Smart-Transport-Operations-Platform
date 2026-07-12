import { motion } from 'framer-motion';
import {
    BarChart3,
    Fuel,
    Gauge,
    DollarSign,
    TrendingUp,
    Trophy,
    Car,
    ArrowUpRight,
    ArrowDownRight,
} from 'lucide-react';
import { Card, Pill } from '../ui';
import { AnimatedNumber, ProgressBar } from '../motion';
import { cn, formatCurrency } from '../../lib/tokens';
import { MONTHLY_REVENUE, COSTLIEST_VEHICLES, VEHICLES, DRIVERS } from '../../lib/data';

// ── SVG line chart ───────────────────────────────────────────────────────────
const CHART_W = 600;
const CHART_H = 220;
const PAD = { top: 24, right: 16, bottom: 32, left: 42 };

function RevenueLineChart({ data }: { data: typeof MONTHLY_REVENUE }) {
    const maxVal = Math.max(...data.map((d) => d.value));
    const minVal = Math.min(...data.map((d) => d.value));
    const range = maxVal - minVal || 1;

    const innerW = CHART_W - PAD.left - PAD.right;
    const innerH = CHART_H - PAD.top - PAD.bottom;

    const xOf = (i: number) => PAD.left + (i / (data.length - 1)) * innerW;
    const yOf = (v: number) => PAD.top + innerH - ((v - minVal) / range) * innerH;

    const linePts = data.map((d, i) => `${xOf(i)},${yOf(d.value)}`).join(' ');
    const areaPath = [
        `M ${xOf(0)},${yOf(data[0].value)}`,
        ...data.map((d, i) => `L ${xOf(i)},${yOf(d.value)}`),
        `L ${xOf(data.length - 1)},${PAD.top + innerH}`,
        `L ${xOf(0)},${PAD.top + innerH}`,
        'Z',
    ].join(' ');

    // 4 horizontal grid lines
    const gridLines = Array.from({ length: 4 }, (_, i) => {
        const pct = i / 3;
        const val = Math.round(minVal + pct * range);
        const y = PAD.top + innerH - pct * innerH;
        return { y, val };
    });

    return (
        <svg
            viewBox={`0 0 ${CHART_W} ${CHART_H}`}
            className="w-full"
            aria-label="Monthly revenue line chart"
        >
            <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#60a5fa" />
                    <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
            </defs>

            {/* Grid lines + Y labels */}
            {gridLines.map(({ y, val }) => (
                <g key={val}>
                    <line
                        x1={PAD.left} y1={y}
                        x2={CHART_W - PAD.right} y2={y}
                        stroke="rgba(255,255,255,0.06)" strokeWidth="1"
                    />
                    <text
                        x={PAD.left - 6} y={y + 4}
                        textAnchor="end"
                        fontSize="10"
                        fill="#9ca3af"
                    >
                        ${val}K
                    </text>
                </g>
            ))}

            {/* Area fill */}
            <path d={areaPath} fill="url(#areaGrad)" />

            {/* Line */}
            <polyline
                points={linePts}
                fill="none"
                stroke="url(#lineGrad)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
            />

            {/* Data points + labels */}
            {data.map((d, i) => {
                const cx = xOf(i);
                const cy = yOf(d.value);
                const isPeak = d.value === maxVal;
                return (
                    <g key={d.month}>
                        {/* Month label */}
                        <text
                            x={cx} y={PAD.top + innerH + 20}
                            textAnchor="middle"
                            fontSize="10"
                            fill="#9ca3af"
                        >
                            {d.month}
                        </text>
                        {/* Dot */}
                        <circle
                            cx={cx} cy={cy} r={isPeak ? 5 : 3.5}
                            fill={isPeak ? '#34d399' : '#3b82f6'}
                            stroke={isPeak ? '#064e3b' : '#1e3a8a'}
                            strokeWidth="1.5"
                        />
                        {/* Value label above dot */}
                        <text
                            x={cx} y={cy - 9}
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="600"
                            fill={isPeak ? '#34d399' : '#93c5fd'}
                        >
                            ${d.value}K
                        </text>
                    </g>
                );
            })}
        </svg>
    );
}

const SUMMARY = [
    { label: 'Fuel Efficiency', value: 7.4, suffix: ' km/l', icon: Fuel, tone: 'secondary', delta: '+0.4', up: true },
    { label: 'Fleet Utilization', value: 68, suffix: '%', icon: Gauge, tone: 'primary', delta: '+5%', up: true },
    { label: 'Operational Cost', value: 18420, prefix: '$', icon: DollarSign, tone: 'tertiary', delta: '+8.2%', up: false },
    { label: 'Vehicle ROI', value: 14.6, suffix: '%', icon: TrendingUp, tone: 'secondary', delta: '+2.1%', up: true },
];

const TONE_STYLE: Record<string, { bg: string; text: string }> = {
    primary: { bg: 'bg-primary-500/15', text: 'text-primary-400' },
    secondary: { bg: 'bg-secondary-500/15', text: 'text-secondary-400' },
    tertiary: { bg: 'bg-tertiary-500/15', text: 'text-tertiary-400' },
};

const IDLE_VEHICLES = VEHICLES.filter((v) => v.status === 'off_duty' || v.status === 'available').length;
const ACTIVE_DRIVERS = DRIVERS.filter((d) => d.status === 'on_trip').length;
const IDLE_DRIVERS = DRIVERS.length - ACTIVE_DRIVERS;

export function AnalyticsView() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-1">
                <h1 className="font-display text-2xl font-extrabold tracking-tight">Reports & Deep Analytics</h1>
                <p className="text-sm text-muted">Revenue, cost, utilization and ROI performance across the fleet.</p>
            </div>

            {/* Summary metric grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {SUMMARY.map((m, i) => {
                    const s = TONE_STYLE[m.tone];
                    return (
                        <motion.div
                            key={m.label}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.06 }}
                        >
                            <Card hover>
                                <div className="flex items-start justify-between">
                                    <div className={cn('grid h-10 w-10 place-items-center rounded-xl', s.bg, s.text)}>
                                        <m.icon className="h-5 w-5" />
                                    </div>
                                    <span className={cn('flex items-center gap-0.5 text-xs font-semibold', m.up ? 'text-secondary-400' : 'text-red-400')}>
                                        {m.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                                        {m.delta}
                                    </span>
                                </div>
                                <div className="mt-4 font-display text-3xl font-extrabold">
                                    <AnimatedNumber value={m.value} prefix={m.prefix || ''} suffix={m.suffix || ''} decimals={m.value < 100 ? 1 : 0} />
                                </div>
                                <div className="mt-1 text-xs text-muted">{m.label}</div>
                            </Card>
                        </motion.div>
                    );
                })}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Monthly revenue line chart */}
                <Card className="lg:col-span-2">
                    <div className="mb-6 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary-500/15 text-primary-400">
                                <BarChart3 className="h-4.5 w-4.5" />
                            </div>
                            <div>
                                <h2 className="font-display text-sm font-bold">Monthly Revenue</h2>
                                <p className="text-xs text-muted">Breakdown in thousands ($K)</p>
                            </div>
                        </div>
                        <Pill tone="success"><TrendingUp className="h-3 w-3" /> +18% YoY</Pill>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <RevenueLineChart data={MONTHLY_REVENUE} />
                    </motion.div>
                </Card>

                {/* Costliest vehicles leaderboard */}
                <Card>
                    <div className="mb-5 flex items-center gap-2.5">
                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-tertiary-500/15 text-tertiary-400">
                            <Trophy className="h-4.5 w-4.5" />
                        </div>
                        <div>
                            <h2 className="font-display text-sm font-bold">Costliest Vehicles</h2>
                            <p className="text-xs text-muted">By maintenance spend</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {COSTLIEST_VEHICLES.map((v, i) => (
                            <motion.div
                                key={v.reg}
                                initial={{ opacity: 0, x: 16 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.06 }}
                                className="flex items-center gap-3"
                            >
                                <div className={cn(
                                    'grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold',
                                    i === 0 ? 'bg-tertiary-500/20 text-tertiary-300' : 'bg-white/5 text-muted',
                                )}>
                                    {i + 1}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between">
                                        <span className="truncate text-sm font-semibold">{v.name}</span>
                                        <span className="text-xs font-bold">{formatCurrency(v.cost)}</span>
                                    </div>
                                    <div className="mt-1 flex items-center justify-between">
                                        <span className="font-mono text-[10px] text-primary-400">{v.reg}</span>
                                        <span className={cn('flex items-center gap-0.5 text-[10px] font-semibold', v.roi >= 0 ? 'text-secondary-400' : 'text-red-400')}>
                                            {v.roi >= 0 ? <ArrowUpRight className="h-2.5 w-2.5" /> : <ArrowDownRight className="h-2.5 w-2.5" />}
                                            {Math.abs(v.roi)}% ROI
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Idle & driver utilization */}
            <div className="grid gap-6 sm:grid-cols-2">
                <Card>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-display text-sm font-bold">Idle Vehicle Stats</h2>
                        <Pill tone="warning">{IDLE_VEHICLES} idle</Pill>
                    </div>
                    <div className="space-y-4">
                        {VEHICLES.filter((v) => v.status === 'off_duty' || v.status === 'available').map((v) => (
                            <div key={v.id}>
                                <div className="mb-1.5 flex items-center justify-between text-xs">
                                    <span className="flex items-center gap-2">
                                        <Car className="h-3.5 w-3.5 text-muted" />
                                        <span className="font-mono text-primary-400">{v.regNo}</span>
                                        <span className="text-muted">{v.name}</span>
                                    </span>
                                    <span className="font-semibold">{v.utilization}%</span>
                                </div>
                                <ProgressBar value={v.utilization} tone={v.utilization > 60 ? 'bg-secondary-500' : 'bg-tertiary-500'} height="h-1.5" />
                            </div>
                        ))}
                    </div>
                </Card>

                <Card>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-display text-sm font-bold">Driver Utilization</h2>
                        <Pill tone="success">{ACTIVE_DRIVERS} active</Pill>
                    </div>
                    <div className="space-y-4">
                        {DRIVERS.map((d) => (
                            <div key={d.id}>
                                <div className="mb-1.5 flex items-center justify-between text-xs">
                                    <span className="flex items-center gap-2">
                                        <div
                                            className="grid h-5 w-5 place-items-center rounded-full text-[9px] font-bold text-white"
                                            style={{ backgroundColor: `hsl(${d.avatarHue} 70% 45%)` }}
                                        >
                                            {d.name.split(' ').map((n) => n[0]).join('')}
                                        </div>
                                        <span className="font-semibold">{d.name}</span>
                                    </span>
                                    <span className="font-semibold">{d.tripCompletionRate}%</span>
                                </div>
                                <ProgressBar value={d.tripCompletionRate} tone={d.tripCompletionRate >= 90 ? 'bg-secondary-500' : 'bg-primary-500'} height="h-1.5" />
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/6 pt-4 text-xs">
                        <div>
                            <div className="text-muted">Active Drivers</div>
                            <div className="font-display text-lg font-bold text-secondary-400">{ACTIVE_DRIVERS}</div>
                        </div>
                        <div>
                            <div className="text-muted">Idle Drivers</div>
                            <div className="font-display text-lg font-bold text-muted">{IDLE_DRIVERS}</div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
