import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    HelpCircle,
    Search,
    ChevronDown,
    Truck,
    Route,
    ShieldCheck,
    BarChart3,
    Wrench,
    Fuel,
    Settings,
    BookOpen,
    Mail,
} from 'lucide-react';
import { Card, Pill } from '../ui';
import { cn } from '../../lib/tokens';
import { FAQS } from '../../lib/data';

const CATEGORIES = [
    { icon: Truck, label: 'Fleet Management', count: 8 },
    { icon: Route, label: 'Trip Dispatch', count: 12 },
    { icon: ShieldCheck, label: 'Safety & Compliance', count: 6 },
    { icon: Wrench, label: 'Maintenance', count: 9 },
    { icon: Fuel, label: 'Fuel & Expenses', count: 5 },
    { icon: BarChart3, label: 'Analytics', count: 7 },
    { icon: Settings, label: 'Settings & RBAC', count: 4 },
];

const QUICK_LINKS = [
    { icon: BookOpen, label: 'Getting Started Guide', desc: 'Set up your depot and first vehicle' },
    { icon: Route, label: 'Dispatch Workflow', desc: 'Plan and track your first trip' },
    { icon: ShieldCheck, label: 'Role Permissions', desc: 'Understand the 4-role RBAC model' },
    { icon: BarChart3, label: 'Reading Reports', desc: 'Interpret ROI and utilization metrics' },
];

export function HelpView() {
    const [search, setSearch] = useState('');
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-1">
                <h1 className="font-display text-2xl font-extrabold tracking-tight">Help Center</h1>
                <p className="text-sm text-muted">Guides, FAQs and resources to get the most out of TransitOps.</p>
            </div>

            {/* Search hero */}
            <Card glass className="relative overflow-hidden !p-8">
                <div className="absolute inset-0 bg-radial-primary" />
                <div className="relative mx-auto max-w-xl text-center">
                    <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-primary-500/15 text-primary-400">
                        <HelpCircle className="h-6 w-6" />
                    </div>
                    <h2 className="font-display text-xl font-bold">How can we help?</h2>
                    <p className="mt-1.5 text-sm text-muted">Search our knowledge base across all modules.</p>
                    <div className="relative mt-5">
                        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search for guides, FAQs…"
                            className="w-full rounded-xl border border-white/8 bg-white/5 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20"
                        />
                    </div>
                </div>
            </Card>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Quick links */}
                <div className="space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Quick Links</h3>
                    {QUICK_LINKS.map((q) => (
                        <Card key={q.label} hover className="!p-4">
                            <div className="flex items-center gap-3">
                                <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary-500/15 text-primary-400">
                                    <q.icon className="h-4.5 w-4.5" />
                                </div>
                                <div>
                                    <div className="text-sm font-semibold">{q.label}</div>
                                    <div className="text-xs text-muted">{q.desc}</div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* FAQ accordion */}
                <div className="lg:col-span-2">
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Frequently Asked Questions</h3>
                    <div className="space-y-3">
                        {FAQS.map((f, i) => (
                            <div key={i} className="overflow-hidden rounded-xl border border-white/6 bg-white/3">
                                <button
                                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                                >
                                    <span className="text-sm font-semibold">{f.q}</span>
                                    <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted transition-transform', openFaq === i && 'rotate-180')} />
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
                </div>
            </div>

            {/* Categories */}
            <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Browse by Category</h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {CATEGORIES.map((c) => (
                        <Card key={c.label} hover className="!p-4">
                            <div className="flex items-center gap-3">
                                <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-primary-400">
                                    <c.icon className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="text-sm font-semibold">{c.label}</div>
                                    <div className="text-xs text-muted">{c.count} articles</div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Contact */}
            <Card className="!p-6">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                        <div className="grid h-11 w-11 place-items-center rounded-xl bg-secondary-500/15 text-secondary-400">
                            <Mail className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-display text-sm font-bold">Still need help?</h3>
                            <p className="text-xs text-muted">Our support team responds within 4 hours.</p>
                        </div>
                    </div>
                    <Pill tone="brand">support@transitops.io</Pill>
                </div>
            </Card>
        </div>
    );
}
