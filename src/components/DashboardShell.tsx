import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Truck,
    LayoutDashboard,
    Boxes,
    Users,
    Route,
    Wrench,
    Fuel,
    BarChart3,
    Settings,
    Search,
    Bell,
    Menu,
    X,
    CircleDot,
    HelpCircle,
    User,
    LogOut,
    Info,
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
} from 'lucide-react';
import { cn, ROLES, type Role } from '../lib/tokens';
import { NOTIFICATIONS, VEHICLES, DRIVERS, TRIPS } from '../lib/data';
import { canAccess } from '../lib/rbac';

export type ViewKey =
    | 'dashboard'
    | 'fleet'
    | 'drivers'
    | 'trips'
    | 'maintenance'
    | 'fuel'
    | 'analytics'
    | 'settings'
    | 'help'
    | 'profile';

export const NAV_ITEMS: { key: ViewKey; label: string; icon: typeof Truck }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'fleet', label: 'Fleet', icon: Boxes },
    { key: 'drivers', label: 'Drivers', icon: Users },
    { key: 'trips', label: 'Trips', icon: Route },
    { key: 'maintenance', label: 'Maintenance', icon: Wrench },
    { key: 'fuel', label: 'Fuel & Expenses', icon: Fuel },
    { key: 'analytics', label: 'Analytics', icon: BarChart3 },
    { key: 'settings', label: 'Settings', icon: Settings },
];

export function DashboardShell({
    active,
    onNavigate,
    role,
    onLogout,
    children,
}: {
    active: ViewKey;
    onNavigate: (v: ViewKey) => void;
    role: Role;
    onLogout: () => void;
    children: React.ReactNode;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    return (
        <div className="min-h-screen bg-neutralBg text-neutralText">
            {/* Sidebar */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSidebarOpen(false)}
                        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
                    />
                )}
            </AnimatePresence>

            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/6 bg-ink-850 transition-transform lg:translate-x-0',
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full',
                )}
            >
                <div className="flex h-16 items-center justify-between border-b border-white/6 px-5">
                    <div className="flex items-center gap-2.5">
                        <div className="grid h-9 w-9 place-items-center rounded-xl gradient-primary shadow-glow-sm">
                            <Truck className="h-5 w-5 text-white" />
                        </div>
                        <span className="font-display text-lg font-extrabold tracking-tight">
                            Transit<span className="text-primary-400">Ops</span>
                        </span>
                    </div>
                    <button
                        className="rounded-lg p-1.5 text-muted hover:bg-white/5 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto p-3 scrollbar-thin">
                    {NAV_ITEMS.filter((item) => canAccess(role, item.key)).map((item) => {
                        const isActive = active === item.key;
                        return (
                            <button
                                key={item.key}
                                onClick={() => {
                                    onNavigate(item.key);
                                    setSidebarOpen(false);
                                }}
                                className={cn(
                                    'group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                                    isActive
                                        ? 'bg-primary-500/12 text-primary-300'
                                        : 'text-muted hover:bg-white/4 hover:text-neutralText',
                                )}
                            >
                                {isActive && (
                                    <motion.span
                                        layoutId="nav-active"
                                        className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary-500"
                                    />
                                )}
                                <item.icon className={cn('h-4.5 w-4.5', isActive ? 'text-primary-400' : '')} />
                                {item.label}
                            </button>
                        );
                    })}
                </nav>

                <div className="border-t border-white/6 p-3">
                    <button
                        onClick={() => onNavigate('help')}
                        className={cn(
                            'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                            active === 'help'
                                ? 'bg-primary-500/12 text-primary-300'
                                : 'text-muted hover:bg-white/4 hover:text-neutralText',
                        )}
                    >
                        <HelpCircle className="h-4.5 w-4.5" /> Help Center
                    </button>
                    <div className="mt-3 rounded-xl border border-white/6 bg-white/3 p-3">
                        <div className="flex items-center gap-2 text-xs text-muted">
                            <CircleDot className="h-3 w-3 text-secondary-400" />
                            All systems operational
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main */}
            <div className="lg:pl-64">
                {/* Top header */}
                <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/6 bg-neutralBg/85 px-4 backdrop-blur-xl lg:px-6">
                    <button
                        className="rounded-lg p-2 text-muted hover:bg-white/5 lg:hidden"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <Menu className="h-5 w-5" />
                    </button>

                    <button
                        onClick={() => setSearchOpen(true)}
                        className="group flex flex-1 items-center gap-2.5 rounded-xl border border-white/8 bg-white/4 px-3.5 py-2.5 text-sm text-muted transition hover:border-primary-500/30 hover:bg-white/6 max-w-md"
                    >
                        <Search className="h-4 w-4" />
                        <span>Search vehicles, drivers, trips…</span>
                        <kbd className="ml-auto hidden rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-muted sm:block">
                            ⌘K
                        </kbd>
                    </button>

                    <div className="ml-auto flex items-center gap-2">
                        <RoleSelector role={role} />
                        <button
                            onClick={() => setNotifOpen(true)}
                            className="relative rounded-xl border border-white/8 bg-white/4 p-2.5 text-muted transition hover:border-primary-500/30 hover:text-neutralText"
                        >
                            <Bell className="h-4.5 w-4.5" />
                            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-tertiary-500" />
                        </button>
                        <button
                            onClick={() => setProfileOpen(true)}
                            className="flex items-center gap-2.5 rounded-xl border border-white/8 bg-white/4 p-1.5 pr-3 transition hover:border-primary-500/30"
                        >
                            <div className="grid h-7 w-7 place-items-center rounded-lg gradient-primary text-xs font-bold text-white">
                                RK
                            </div>
                            <div className="hidden text-left sm:block">
                                <div className="text-xs font-semibold leading-tight">Raven K.</div>
                                <div className="text-[10px] text-muted">{role}</div>
                            </div>
                        </button>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-4 lg:p-6">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={active}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        >
                            {children}
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>

            {/* Notifications drawer */}
            <NotificationsDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
            {/* Global search overlay */}
            <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} onNavigate={onNavigate} />
            {/* User profile */}
            <UserProfileDrawer
                open={profileOpen}
                onClose={() => setProfileOpen(false)}
                role={role}
                onLogout={onLogout}
                onNavigate={onNavigate}
            />
        </div>
    );
}

function RoleSelector({ role }: { role: Role }) {
    return (
        <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/4 px-3 py-2.5 text-xs font-semibold">
            <CircleDot className="h-3.5 w-3.5 text-primary-400" />
            <span className="hidden sm:inline">{role}</span>
        </div>
    );
}

const TONE_ICON = {
    success: CheckCircle2,
    info: Info,
    warning: AlertTriangle,
};
const TONE_COLOR = {
    success: 'text-secondary-400 bg-secondary-500/15',
    info: 'text-primary-400 bg-primary-500/15',
    warning: 'text-tertiary-400 bg-tertiary-500/15',
};

function NotificationsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
                        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l border-white/8 bg-ink-850"
                    >
                        <div className="flex h-16 items-center justify-between border-b border-white/6 px-5">
                            <div className="flex items-center gap-2">
                                <Bell className="h-4.5 w-4.5 text-primary-400" />
                                <h3 className="font-display text-sm font-bold">Notifications</h3>
                            </div>
                            <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-white/5">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="flex-1 space-y-3 overflow-y-auto p-4 scrollbar-thin">
                            {NOTIFICATIONS.map((n) => {
                                const Icon = TONE_ICON[n.tone];
                                return (
                                    <div key={n.id} className="rounded-xl border border-white/6 bg-white/3 p-4">
                                        <div className="flex items-start gap-3">
                                            <div className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-lg', TONE_COLOR[n.tone])}>
                                                <Icon className="h-4.5 w-4.5" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="text-sm font-semibold">{n.title}</h4>
                                                    <span className="text-[10px] text-muted">{n.time}</span>
                                                </div>
                                                <p className="mt-1 text-xs text-muted">{n.body}</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="border-t border-white/6 p-4">
                            <button className="w-full rounded-xl border border-white/8 bg-white/4 py-2.5 text-sm font-semibold text-muted transition hover:text-neutralText">
                                Mark all as read
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

function GlobalSearch({
    open,
    onClose,
    onNavigate,
}: {
    open: boolean;
    onClose: () => void;
    onNavigate: (v: ViewKey) => void;
}) {
    const [query, setQuery] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (open) setTimeout(() => inputRef.current?.focus(), 60);
        else setQuery('');
    }, [open]);

    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                if (!open) {
                    // open handled by parent via searchOpen; simplest: dispatch click
                }
            }
            if (e.key === 'Escape') onClose();
        }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    const results = useMemo(() => {
        if (!query.trim()) return { vehicles: [], drivers: [], trips: [] };
        const q = query.toLowerCase();
        return {
            vehicles: VEHICLES.filter(
                (v) => v.regNo.toLowerCase().includes(q) || v.name.toLowerCase().includes(q),
            ).slice(0, 3),
            drivers: DRIVERS.filter((d) => d.name.toLowerCase().includes(q)).slice(0, 3),
            trips: TRIPS.filter(
                (t) => t.ref.toLowerCase().includes(q) || t.destination.toLowerCase().includes(q),
            ).slice(0, 3),
        };
    }, [query]);

    const hasResults =
        results.vehicles.length + results.drivers.length + results.trips.length > 0;

    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: -20 }}
                        transition={{ duration: 0.2 }}
                        className="fixed left-1/2 top-24 z-50 w-full max-w-xl -translate-x-1/2 px-4"
                    >
                        <div className="overflow-hidden rounded-2xl border border-white/8 bg-ink-850 shadow-float">
                            <div className="flex items-center gap-3 border-b border-white/6 px-4 py-3.5">
                                <Search className="h-5 w-5 text-muted" />
                                <input
                                    ref={inputRef}
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Search vehicles, drivers, trips…"
                                    className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
                                />
                                <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-muted">
                                    ESC
                                </kbd>
                            </div>
                            <div className="max-h-96 overflow-y-auto p-2 scrollbar-thin">
                                {!query.trim() && (
                                    <div className="px-3 py-8 text-center text-sm text-muted">
                                        Start typing to search across the entire platform.
                                    </div>
                                )}
                                {query.trim() && !hasResults && (
                                    <div className="px-3 py-8 text-center text-sm text-muted">
                                        No matches for "{query}".
                                    </div>
                                )}
                                {hasResults && (
                                    <div className="space-y-4 p-2">
                                        {results.vehicles.length > 0 && (
                                            <SearchGroup title="Vehicles" onMore={() => onNavigate('fleet')}>
                                                {results.vehicles.map((v) => (
                                                    <SearchRow
                                                        key={v.id}
                                                        label={`${v.regNo} · ${v.name}`}
                                                        sub={v.model}
                                                        tag={v.type}
                                                    />
                                                ))}
                                            </SearchGroup>
                                        )}
                                        {results.drivers.length > 0 && (
                                            <SearchGroup title="Drivers" onMore={() => onNavigate('drivers')}>
                                                {results.drivers.map((d) => (
                                                    <SearchRow key={d.id} label={d.name} sub={d.licenseNo} tag={d.vehicleCategory} />
                                                ))}
                                            </SearchGroup>
                                        )}
                                        {results.trips.length > 0 && (
                                            <SearchGroup title="Trips" onMore={() => onNavigate('trips')}>
                                                {results.trips.map((t) => (
                                                    <SearchRow key={t.id} label={t.ref} sub={`${t.source} → ${t.destination}`} tag={t.status} />
                                                ))}
                                            </SearchGroup>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

function SearchGroup({
    title,
    children,
    onMore,
}: {
    title: string;
    children: React.ReactNode;
    onMore: () => void;
}) {
    return (
        <div>
            <div className="mb-1.5 flex items-center justify-between px-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">{title}</span>
                <button onClick={onMore} className="text-[10px] font-semibold text-primary-400 hover:text-primary-300">
                    View all →
                </button>
            </div>
            <div className="space-y-0.5">{children}</div>
        </div>
    );
}

function SearchRow({ label, sub, tag }: { label: string; sub: string; tag: string }) {
    return (
        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-white/5">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary-500/15 text-primary-400">
                <CircleDot className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{label}</div>
                <div className="truncate text-xs text-muted">{sub}</div>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-muted">
                {tag}
            </span>
        </button>
    );
}

function UserProfileDrawer({
    open,
    onClose,
    role,
    onLogout,
    onNavigate,
}: {
    open: boolean;
    onClose: () => void;
    role: Role;
    onLogout: () => void;
    onNavigate: (v: ViewKey) => void;
}) {
    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
                        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l border-white/8 bg-ink-850"
                    >
                        <div className="flex h-16 items-center justify-between border-b border-white/6 px-5">
                            <div className="flex items-center gap-2">
                                <User className="h-4.5 w-4.5 text-primary-400" />
                                <h3 className="font-display text-sm font-bold">User Profile</h3>
                            </div>
                            <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-white/5">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex-1 space-y-5 overflow-y-auto p-5 scrollbar-thin">
                            <div className="flex flex-col items-center rounded-2xl border border-white/6 bg-white/3 p-6 text-center">
                                <div className="grid h-16 w-16 place-items-center rounded-2xl gradient-primary text-xl font-bold text-white shadow-glow">
                                    RK
                                </div>
                                <h4 className="mt-3 font-display text-base font-bold">Raven K.</h4>
                                <p className="text-xs text-muted">raven.k@transitops.io</p>
                                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-primary-500/30 bg-primary-500/15 px-2.5 py-1 text-xs font-semibold text-primary-300">
                                    <CircleDot className="h-3 w-3" /> {role}
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h5 className="text-xs font-semibold uppercase tracking-wider text-muted">Account</h5>
                                {[
                                    { label: 'Profile Settings', icon: User, view: 'settings' as ViewKey },
                                    { label: 'Help Center', icon: HelpCircle, view: 'help' as ViewKey },
                                ].map((item) => (
                                    <button
                                        key={item.label}
                                        onClick={() => {
                                            onNavigate(item.view);
                                            onClose();
                                        }}
                                        className="flex w-full items-center gap-3 rounded-xl border border-white/6 bg-white/3 p-3 text-sm transition hover:border-primary-500/30"
                                    >
                                        <item.icon className="h-4.5 w-4.5 text-primary-400" />
                                        {item.label}
                                        <ArrowRight className="ml-auto h-4 w-4 text-muted" />
                                    </button>
                                ))}
                            </div>

                            <div className="rounded-xl border border-white/6 bg-white/3 p-4">
                                <h5 className="text-xs font-semibold uppercase tracking-wider text-muted">Session</h5>
                                <div className="mt-2 space-y-1.5 text-sm">
                                    <div className="flex justify-between"><span className="text-muted">Last login</span><span>Today, 08:14</span></div>
                                    <div className="flex justify-between"><span className="text-muted">Session expires</span><span>in 8h</span></div>
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-white/6 p-4">
                            <button
                                onClick={onLogout}
                                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
                            >
                                <LogOut className="h-4 w-4" /> Sign out
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
