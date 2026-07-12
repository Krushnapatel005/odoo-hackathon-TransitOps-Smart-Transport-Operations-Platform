import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Truck,
    Caravan as VanIcon,
    Car,
    LayoutDashboard,
    Route,
    Wrench,
    Fuel,
    BarChart3,
    ShieldCheck,
    Search,
    ChevronDown,
    CheckCircle2,
    ArrowRight,
    Quote,
    Menu,
    X,
    Boxes,
    Gauge,
    MapPin,
    CircleDot,
} from 'lucide-react';
import { Button, Card, Pill } from './ui';
import { ProgressRing, ProgressBar, AnimatedNumber } from './motion';
import {
    TESTIMONIALS,
    FAQS,
    TRIPS,
    MONTHLY_REVENUE,
} from '../lib/data';
import { cn } from '../lib/tokens';

const NAV = [
    { label: 'Features', href: '#features' },
    { label: 'Workflow', href: '#workflow' },
    { label: 'Showcase', href: '#showcase' },
    { label: 'FAQ', href: '#faq' },
];

const FEATURES = [
    { icon: LayoutDashboard, title: 'Executive Dashboard', body: 'High-level telemetry across fleet, trips, drivers and utilization in one glance.', tone: 'primary' },
    { icon: Boxes, title: 'Vehicle Registry', body: 'Strictly typed fleet inventory with capacity, odometer and acquisition cost tracking.', tone: 'secondary' },
    { icon: Route, title: 'Trip Dispatcher', body: 'Multi-step dispatch workflow with live route cards, timers and ETA tracking.', tone: 'primary' },
    { icon: Wrench, title: 'Maintenance Logs', body: 'Digital service records with status grid tracking every active repair.', tone: 'tertiary' },
    { icon: Fuel, title: 'Fuel & Expenses', body: 'Separate fuel and expense ledgers with auto-computed total operational cost.', tone: 'secondary' },
    { icon: BarChart3, title: 'Deep Analytics', body: 'Revenue breakdowns, costliest vehicle leaderboards and ROI performance.', tone: 'primary' },
];

const WORKFLOW = [
    { step: '01', title: 'Register Fleet', body: 'Add Trucks, Mini Vans and Vans with capacity and cost data.', icon: Boxes },
    { step: '02', title: 'Assign Drivers', body: 'Onboard drivers with license, safety ratings and RBAC roles.', icon: ShieldCheck },
    { step: '03', title: 'Dispatch Trips', body: 'Plan routes, validate cargo, and track live transit progress.', icon: Route },
    { step: '04', title: 'Analyze & Optimize', body: 'Review ROI, fuel efficiency and operational cost analytics.', icon: BarChart3 },
];

const TONE_MAP: Record<string, string> = {
    primary: 'bg-primary-500/15 text-primary-400 border-primary-500/20',
    secondary: 'bg-secondary-500/15 text-secondary-400 border-secondary-500/20',
    tertiary: 'bg-tertiary-500/15 text-tertiary-400 border-tertiary-500/20',
};

const VEHICLE_ICON: Record<string, typeof Truck> = {
    Truck,
    'Mini Van': Car,
    Van: VanIcon,
};

export function LandingPage({ onEnter }: { onEnter: () => void }) {
    const [mobileNav, setMobileNav] = useState(false);
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    return (
        <div className="min-h-screen bg-neutralBg text-neutralText">
            {/* Nav */}
            <header className="sticky top-0 z-40 border-b border-white/5 bg-neutralBg/80 backdrop-blur-xl">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
                    <Brand />
                    <nav className="hidden items-center gap-8 md:flex">
                        {NAV.map((n) => (
                            <a
                                key={n.href}
                                href={n.href}
                                className="text-sm font-medium text-muted transition-colors hover:text-neutralText"
                            >
                                {n.label}
                            </a>
                        ))}
                    </nav>
                    <div className="hidden items-center gap-3 md:flex">
                        <Button variant="ghost" size="sm" onClick={onEnter}>
                            Sign in
                        </Button>
                        <Button size="sm" onClick={onEnter} rightIcon={<ArrowRight className="h-4 w-4" />}>
                            Launch Platform
                        </Button>
                    </div>
                    <button
                        className="rounded-lg p-2 text-muted md:hidden"
                        onClick={() => setMobileNav((v) => !v)}
                    >
                        {mobileNav ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>
                <AnimatePresence>
                    {mobileNav && (
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: 'auto' }}
                            exit={{ height: 0 }}
                            className="overflow-hidden border-t border-white/5 md:hidden"
                        >
                            <div className="space-y-3 px-5 py-4">
                                {NAV.map((n) => (
                                    <a
                                        key={n.href}
                                        href={n.href}
                                        onClick={() => setMobileNav(false)}
                                        className="block text-sm font-medium text-muted"
                                    >
                                        {n.label}
                                    </a>
                                ))}
                                <Button className="w-full" onClick={onEnter}>
                                    Launch Platform
                                </Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>

            {/* Hero */}
            <section className="relative overflow-hidden bg-radial-primary">
                <div className="absolute inset-0 bg-grid-faint [background-size:40px_40px] opacity-40" />
                <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <Pill tone="brand" className="mb-5">
                            <CircleDot className="h-3 w-3" /> Smart Transport Operations
                        </Pill>
                        <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                            Run your fleet with
                            <span className="text-gradient-brand"> precision</span> at every
                            mile.
                        </h1>
                        <p className="mt-6 max-w-xl text-lg text-muted">
                            TransitOps unifies dispatch, drivers, maintenance, fuel and
                            analytics into one role-aware platform built for Trucks, Mini Vans
                            and Vans.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            <Button size="lg" onClick={onEnter} rightIcon={<ArrowRight className="h-4 w-4" />}>
                                Launch Platform
                            </Button>
                            <a href="#features" className="text-sm font-semibold text-muted hover:text-neutralText">
                                Explore features →
                            </a>
                        </div>
                        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted">
                            <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-secondary-400" /> No credit card required</span>
                            <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-secondary-400" /> 4 RBAC roles built-in</span>
                            <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-secondary-400" /> Real-time dispatch</span>
                        </div>
                    </motion.div>

                    <HeroVisual />
                </div>
            </section>

            {/* Features */}
            <section id="features" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
                <SectionHeading
                    eyebrow="Features"
                    title="Everything your transport ops team needs"
                    subtitle="Six tightly integrated modules that cover the full lifecycle of every vehicle, driver and trip."
                />
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {FEATURES.map((f, i) => (
                        <motion.div
                            key={f.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: i * 0.06 }}
                        >
                            <Card hover className="h-full">
                                <div className={cn('mb-4 grid h-11 w-11 place-items-center rounded-xl border', TONE_MAP[f.tone])}>
                                    <f.icon className="h-5 w-5" />
                                </div>
                                <h3 className="font-display text-base font-bold">{f.title}</h3>
                                <p className="mt-2 text-sm text-muted">{f.body}</p>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Workflow */}
            <section id="workflow" className="border-y border-white/5 bg-ink-850/50">
                <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
                    <SectionHeading
                        eyebrow="Workflow"
                        title="A four-step path from depot to ROI"
                        subtitle="A guided operating model that takes a new vehicle from registration to measurable return."
                    />
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        {WORKFLOW.map((w, i) => (
                            <motion.div
                                key={w.step}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: i * 0.08 }}
                                className="relative"
                            >
                                <Card hover className="h-full">
                                    <div className="mb-4 flex items-center justify-between">
                                        <span className="font-display text-3xl font-extrabold text-white/10">{w.step}</span>
                                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary-500/15 text-primary-400">
                                            <w.icon className="h-5 w-5" />
                                        </div>
                                    </div>
                                    <h3 className="font-display text-base font-bold">{w.title}</h3>
                                    <p className="mt-2 text-sm text-muted">{w.body}</p>
                                </Card>
                                {i < WORKFLOW.length - 1 && (
                                    <ArrowRight className="absolute -right-3 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-primary-500/40 lg:block" />
                                )}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Fleet Utilization Showcase */}
            <section id="showcase" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
                <SectionHeading
                    eyebrow="Showcase"
                    title="Fleet utilization, live"
                    subtitle="A live widget demonstrating how TransitOps visualizes vehicle status, trips and dispatch state."
                />
                <div className="grid gap-6 lg:grid-cols-3">
                    <Card className="lg:col-span-1">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="font-display text-sm font-bold">Fleet Utilization</h3>
                            <Pill tone="brand">Live</Pill>
                        </div>
                        <div className="grid place-items-center py-4">
                            <ProgressRing value={68} size={150} tone="#3B82F6" label="Utilized" sublabel="10 vehicles" />
                        </div>
                        <div className="mt-4 space-y-3">
                            {[
                                { label: 'On Trip', value: 30, tone: 'bg-primary-500' },
                                { label: 'Available', value: 40, tone: 'bg-secondary-500' },
                                { label: 'In Shop', value: 10, tone: 'bg-tertiary-500' },
                                { label: 'Off Duty', value: 10, tone: 'bg-gray-500' },
                            ].map((row) => (
                                <div key={row.label}>
                                    <div className="mb-1 flex justify-between text-xs">
                                        <span className="text-muted">{row.label}</span>
                                        <span className="font-semibold">{row.value}%</span>
                                    </div>
                                    <ProgressBar value={row.value} tone={row.tone} />
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card className="lg:col-span-2">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="font-display text-sm font-bold">Active Trips Board</h3>
                            <Pill tone="success"><CircleDot className="h-3 w-3" /> 3 in transit</Pill>
                        </div>
                        <div className="space-y-3">
                            {TRIPS.filter((t) => t.status === 'dispatched').map((t) => (
                                <div key={t.id} className="rounded-xl border border-white/6 bg-white/3 p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-xs text-primary-400">{t.ref}</span>
                                                <Pill tone="info">{t.vehicleReg}</Pill>
                                            </div>
                                            <div className="mt-1 flex items-center gap-2 text-sm font-semibold">
                                                <MapPin className="h-3.5 w-3.5 text-muted" /> {t.source}
                                                <ArrowRight className="h-3.5 w-3.5 text-muted" />
                                                {t.destination}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-semibold">{t.eta}</div>
                                            <div className="text-xs text-muted">{t.driverName}</div>
                                        </div>
                                    </div>
                                    <div className="mt-3">
                                        <ProgressBar value={t.progress} tone="bg-primary-500" showValue height="h-1.5" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </section>

            {/* Product screenshots carousel */}
            <ProductCarousel />

            {/* Testimonials */}
            <section className="border-y border-white/5 bg-ink-850/50">
                <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
                    <SectionHeading
                        eyebrow="Testimonials"
                        title="Trusted by transport operations teams"
                        subtitle="Operators across freight, last-mile and compliance love the role-aware control TransitOps brings."
                    />
                    <div className="grid gap-5 md:grid-cols-3">
                        {TESTIMONIALS.map((t, i) => (
                            <motion.div
                                key={t.name}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: i * 0.08 }}
                            >
                                <Card hover className="h-full">
                                    <Quote className="h-7 w-7 text-primary-500/40" />
                                    <p className="mt-3 text-sm leading-relaxed text-neutralText/90">"{t.quote}"</p>
                                    <div className="mt-5 flex items-center gap-3">
                                        <div
                                            className="grid h-10 w-10 place-items-center rounded-full font-semibold text-white"
                                            style={{ backgroundColor: `hsl(${t.hue} 70% 45%)` }}
                                        >
                                            {t.name.split(' ').map((n) => n[0]).join('')}
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold">{t.name}</div>
                                            <div className="text-xs text-muted">{t.role}</div>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section id="faq" className="mx-auto max-w-3xl px-5 py-20 lg:px-8 lg:py-28">
                <SectionHeading
                    eyebrow="FAQ"
                    title="Questions, answered"
                    subtitle="Everything you need to know about vehicle types, roles, dispatch and analytics."
                />
                <div className="space-y-3">
                    {FAQS.map((f, i) => (
                        <div key={i} className="overflow-hidden rounded-xl border border-white/6 bg-white/3">
                            <button
                                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                            >
                                <span className="text-sm font-semibold">{f.q}</span>
                                <ChevronDown
                                    className={cn(
                                        'h-4 w-4 shrink-0 text-muted transition-transform',
                                        openFaq === i && 'rotate-180',
                                    )}
                                />
                            </button>
                            <AnimatePresence>
                                {openFaq === i && (
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: 'auto' }}
                                        exit={{ height: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <p className="px-5 pb-4 text-sm text-muted">{f.a}</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
                <Card glass className="relative overflow-hidden p-10 text-center lg:p-16">
                    <div className="absolute inset-0 bg-radial-primary" />
                    <div className="relative">
                        <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                            Ready to modernize your transport operations?
                        </h2>
                        <p className="mx-auto mt-4 max-w-xl text-muted">
                            Launch the platform and explore the dashboard, fleet registry, dispatcher and analytics in minutes.
                        </p>
                        <div className="mt-8 flex justify-center">
                            <Button size="lg" onClick={onEnter} rightIcon={<ArrowRight className="h-4 w-4" />}>
                                Launch Platform
                            </Button>
                        </div>
                    </div>
                </Card>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/5">
                <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
                    <div className="grid gap-8 md:grid-cols-4">
                        <div className="md:col-span-1">
                            <Brand />
                            <p className="mt-4 max-w-xs text-sm text-muted">
                                Smart transport operations for modern fleets. Trucks, Mini Vans and Vans, unified.
                            </p>
                        </div>
                        {[
                            { title: 'Product', links: ['Features', 'Workflow', 'Showcase', 'FAQ'] },
                            { title: 'Platform', links: ['Dashboard', 'Fleet', 'Dispatcher', 'Analytics'] },
                            { title: 'Company', links: ['About', 'Contact', 'Privacy', 'Terms'] },
                        ].map((col) => (
                            <div key={col.title}>
                                <h4 className="text-sm font-semibold">{col.title}</h4>
                                <ul className="mt-3 space-y-2">
                                    {col.links.map((l) => (
                                        <li key={l}>
                                            <a href="#" className="text-sm text-muted hover:text-neutralText">{l}</a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                    <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-6 text-xs text-muted sm:flex-row">
                        <span>© 2026 TransitOps. All rights reserved.</span>
                        <span>Built for Fleet Managers, Dispatchers, Safety Officers and Financial Analysts.</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function Brand() {
    return (
        <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl gradient-primary shadow-glow-sm">
                <Truck className="h-5 w-5 text-white" />
            </div>
            <span className="font-display text-lg font-extrabold tracking-tight">
                Transit<span className="text-primary-400">Ops</span>
            </span>
        </div>
    );
}

function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
    return (
        <div className="mb-10 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-primary-400">{eyebrow}</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
            <p className="mt-3 text-muted">{subtitle}</p>
        </div>
    );
}

function HeroVisual() {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
        >
            <div className="glass-strong float-animation relative rounded-3xl p-5 shadow-float">
                {/* mock dashboard */}
                <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                        <div className="h-2.5 w-2.5 rounded-full bg-tertiary-400/70" />
                        <div className="h-2.5 w-2.5 rounded-full bg-secondary-400/70" />
                    </div>
                    <div className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1 text-xs text-muted">
                        <Search className="h-3 w-3" /> Search fleet…
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                    {[
                        { label: 'Active Vehicles', value: 4, tone: 'primary' },
                        { label: 'Available', value: 3, tone: 'secondary' },
                        { label: 'In Shop', value: 1, tone: 'tertiary' },
                    ].map((m) => (
                        <div key={m.label} className="rounded-xl border border-white/6 bg-white/3 p-3">
                            <div className="text-xs text-muted">{m.label}</div>
                            <div className="mt-1 font-display text-2xl font-bold">
                                <AnimatedNumber value={m.value} />
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-3 rounded-xl border border-white/6 bg-white/3 p-4">
                    <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold">Active Trips</span>
                        <Pill tone="success"><CircleDot className="h-2.5 w-2.5" /> Live</Pill>
                    </div>
                    <div className="space-y-2.5">
                        {TRIPS.slice(0, 3).map((t) => (
                            <div key={t.id} className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-primary-400">{t.ref}</span>
                                    <span className="text-muted">{t.source} → {t.destination}</span>
                                </div>
                                <span className="font-semibold">{t.eta}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/6 bg-white/3 p-4">
                        <div className="mb-2 text-xs text-muted">Utilization</div>
                        <ProgressBar value={68} tone="bg-primary-500" showValue />
                    </div>
                    <div className="rounded-xl border border-white/6 bg-white/3 p-4">
                        <div className="mb-2 text-xs text-muted">Fleet Types</div>
                        <div className="flex items-center gap-3">
                            {VEHICLE_TYPES_VIS.map((v) => {
                                const Icon = VEHICLE_ICON[v.label];
                                return (
                                    <div key={v.label} className="flex items-center gap-1 text-xs text-muted">
                                        <Icon className="h-3.5 w-3.5 text-primary-400" /> {v.count}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* floating accent */}
            <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -right-4 -top-4 hidden rounded-2xl gradient-secondary p-3 shadow-glow-secondary sm:block"
            >
                <Gauge className="h-6 w-6 text-white" />
            </motion.div>
            <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-4 -left-4 hidden rounded-2xl gradient-tertiary p-3 shadow-glow-tertiary sm:block"
            >
                <ShieldCheck className="h-6 w-6 text-white" />
            </motion.div>
        </motion.div>
    );
}

const VEHICLE_TYPES_VIS = [
    { label: 'Truck', count: 4 },
    { label: 'Van', count: 3 },
    { label: 'Mini Van', count: 3 },
];

function ProductCarousel() {
    const shots = [
        { title: 'Executive Dashboard', desc: 'Telemetry at a glance', icon: LayoutDashboard, tone: 'primary' },
        { title: 'Trip Dispatcher', desc: 'Live board & workflow', icon: Route, tone: 'secondary' },
        { title: 'Fleet Registry', desc: 'Typed vehicle inventory', icon: Boxes, tone: 'tertiary' },
        { title: 'Deep Analytics', desc: 'Revenue & ROI charts', icon: BarChart3, tone: 'primary' },
    ];
    return (
        <section className="border-y border-white/5 bg-ink-850/50">
            <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
                <SectionHeading
                    eyebrow="Product"
                    title="A tour of the platform"
                    subtitle="Screenshots of the core modules you'll use every day."
                />
                <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 scrollbar-thin">
                    {shots.map((s, i) => (
                        <motion.div
                            key={s.title}
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: i * 0.08 }}
                            className="min-w-[300px] flex-1 snap-start sm:min-w-[420px]"
                        >
                            <Card hover className="h-full">
                                <div className="mb-4 flex items-center gap-3">
                                    <div className={cn('grid h-10 w-10 place-items-center rounded-xl border', TONE_MAP[s.tone])}>
                                        <s.icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-display text-sm font-bold">{s.title}</h3>
                                        <p className="text-xs text-muted">{s.desc}</p>
                                    </div>
                                </div>
                                <div className="rounded-xl border border-white/6 bg-gradient-to-br from-white/4 to-transparent p-5">
                                    <MockScreen tone={s.tone} icon={s.icon} />
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function MockScreen({ tone, icon: Icon }: { tone: string; icon: typeof Truck }) {
    const accent = tone === 'primary' ? '#3B82F6' : tone === 'secondary' ? '#10B981' : '#F59E0B';
    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4" style={{ color: accent }} />
                    <div className="h-2 w-24 rounded bg-white/10" />
                </div>
                <div className="h-5 w-16 rounded-full" style={{ backgroundColor: `${accent}22` }} />
            </div>
            <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="rounded-lg border border-white/6 bg-white/3 p-2">
                        <div className="h-1.5 w-10 rounded bg-white/10" />
                        <div className="mt-1.5 h-4 w-8 rounded bg-white/15" />
                    </div>
                ))}
            </div>
            <div className="rounded-lg border border-white/6 bg-white/3 p-3">
                <div className="mb-2 h-2 w-20 rounded bg-white/10" />
                <div className="flex items-end gap-1.5">
                    {MONTHLY_REVENUE.map((m, i) => (
                        <div key={i} className="flex-1" style={{ height: 40 + m.value / 6 }}>
                            <div className="h-full w-full rounded-t" style={{ backgroundColor: `${accent}55` }} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
