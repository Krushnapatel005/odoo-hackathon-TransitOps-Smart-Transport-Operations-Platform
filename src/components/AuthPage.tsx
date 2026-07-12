import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Truck,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ChevronDown,
    ShieldCheck,
    Route,
    BarChart3,
    AlertCircle,
    ArrowRight,
    CircleDot,
} from 'lucide-react';
import { Button } from './ui';
import { cn, ROLES, type Role } from '../lib/tokens';
import { authApi, setToken } from '../lib/api';

const ROLE_ICONS: Record<Role, typeof ShieldCheck> = {
    'Fleet Manager': ShieldCheck,
    Dispatcher: Route,
    'Safety Officer': ShieldCheck,
    'Financial Analyst': BarChart3,
};

export function AuthPage({
    onLogin,
    onBack,
}: {
    onLogin: (role: Role) => void;
    onBack: () => void;
}) {
    const [email, setEmail] = useState('dispatcher@transitops.io');
    const [password, setPassword] = useState('transitops123');
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState<Role>('Dispatcher');
    const [roleOpen, setRoleOpen] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        if (!email || !password) {
            setError('Please enter both email and password.');
            return;
        }
        if (!email.includes('@')) {
            setError('Enter a valid email address.');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        setLoading(true);
        try {
            const res = await authApi.login(email, password);
            setToken(res.accessToken);
            onLogin(res.user.role as Role);
        } catch (err: any) {
            setError(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="grid min-h-screen lg:grid-cols-2">
            {/* Left — brand / tagline panel */}
            <div className="relative hidden flex-col justify-between overflow-hidden bg-ink-850 p-12 lg:flex">
                <div className="absolute inset-0 bg-radial-primary" />
                <div className="absolute inset-0 bg-grid-faint [background-size:40px_40px] opacity-30" />
                <div className="relative">
                    <div className="flex items-center gap-2.5">
                        <div className="grid h-9 w-9 place-items-center rounded-xl gradient-primary shadow-glow-sm">
                            <Truck className="h-5 w-5 text-white" />
                        </div>
                        <span className="font-display text-lg font-extrabold tracking-tight">
                            Transit<span className="text-primary-400">Ops</span>
                        </span>
                    </div>
                </div>

                <div className="relative">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="font-display text-4xl font-extrabold leading-tight tracking-tight"
                    >
                        One login,
                        <br />
                        <span className="text-gradient-brand">four roles.</span>
                    </motion.h2>
                    <p className="mt-4 max-w-sm text-muted">
                        Fleet Manager, Dispatcher, Safety Officer, Financial Analyst — each
                        with a tailored view of the entire operation.
                    </p>

                    <div className="mt-8 space-y-3">
                        {ROLES.map((r, i) => {
                            const Icon = ROLE_ICONS[r];
                            return (
                                <motion.div
                                    key={r}
                                    initial={{ opacity: 0, x: -16 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.5, delay: 0.2 + i * 0.1 }}
                                    className="flex items-center gap-3 rounded-xl border border-white/6 bg-white/3 p-3 backdrop-blur"
                                >
                                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary-500/15 text-primary-400">
                                        <Icon className="h-4 w-4" />
                                    </div>
                                    <span className="text-sm font-semibold">{r}</span>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                <div className="relative text-xs text-muted">
                    © 2026 TransitOps · Smart Transport Operations Platform
                </div>
            </div>

            {/* Right — login form */}
            <div className="flex items-center justify-center bg-neutralBg p-6 sm:p-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="w-full max-w-md"
                >
                    <div className="mb-8 flex items-center justify-between lg:hidden">
                        <div className="flex items-center gap-2.5">
                            <div className="grid h-9 w-9 place-items-center rounded-xl gradient-primary shadow-glow-sm">
                                <Truck className="h-5 w-5 text-white" />
                            </div>
                            <span className="font-display text-lg font-extrabold tracking-tight">
                                Transit<span className="text-primary-400">Ops</span>
                            </span>
                        </div>
                    </div>

                    <h1 className="font-display text-2xl font-extrabold tracking-tight">
                        Welcome back
                    </h1>
                    <p className="mt-1.5 text-sm text-muted">
                        Sign in to your TransitOps workspace.
                    </p>

                    <form onSubmit={submit} className="mt-8 space-y-5">
                        <Field label="Email">
                            <div className="relative">
                                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@company.com"
                                    className={inputCls}
                                />
                            </div>
                        </Field>

                        <Field label="Password">
                            <div className="relative">
                                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className={cn(inputCls, 'pr-11')}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-neutralText"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </Field>

                        <Field label="Role (RBAC)">
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setRoleOpen((v) => !v)}
                                    className={cn(inputCls, 'flex items-center justify-between')}
                                >
                                    <span className="flex items-center gap-2">
                                        <CircleDot className="h-4 w-4 text-primary-400" />
                                        {role}
                                    </span>
                                    <ChevronDown className={cn('h-4 w-4 text-muted transition-transform', roleOpen && 'rotate-180')} />
                                </button>
                                <AnimatePresence>
                                    {roleOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -8 }}
                                            className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-white/8 bg-ink-800 p-1.5 shadow-float"
                                        >
                                            {ROLES.map((r) => {
                                                const Icon = ROLE_ICONS[r];
                                                return (
                                                    <button
                                                        key={r}
                                                        type="button"
                                                        onClick={() => {
                                                            setRole(r);
                                                            setRoleOpen(false);
                                                        }}
                                                        className={cn(
                                                            'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors',
                                                            r === role ? 'bg-primary-500/15 text-primary-300' : 'text-muted hover:bg-white/5 hover:text-neutralText',
                                                        )}
                                                    >
                                                        <Icon className="h-4 w-4" />
                                                        {r}
                                                    </button>
                                                );
                                            })}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </Field>

                        <AnimatePresence>
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                                >
                                    <AlertCircle className="h-4 w-4 shrink-0" />
                                    {error}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center gap-2 text-muted">
                                <input type="checkbox" defaultChecked className="accent-primary-500" />
                                Remember me
                            </label>
                            <a href="#" className="font-semibold text-primary-400 hover:text-primary-300">
                                Forgot password?
                            </a>
                        </div>

                        <Button
                            type="submit"
                            size="lg"
                            className="w-full"
                            disabled={loading}
                            rightIcon={!loading ? <ArrowRight className="h-4 w-4" /> : undefined}
                        >
                            {loading ? 'Signing in…' : 'Sign in to TransitOps'}
                        </Button>
                    </form>

                    <button
                        onClick={onBack}
                        className="mt-6 text-sm text-muted hover:text-neutralText"
                    >
                        ← Back to home
                    </button>
                </motion.div>
            </div>
        </div>
    );
}

const inputCls =
    'w-full rounded-xl border border-white/8 bg-ink-850 py-3 pl-11 pr-4 text-sm text-neutralText placeholder:text-muted/70 outline-none transition appearance-none focus:border-primary-500/50 focus:bg-ink-800 focus:ring-2 focus:ring-primary-500/20';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-neutralText/90">{label}</label>
            {children}
        </div>
    );
}
