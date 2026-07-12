import { motion } from 'framer-motion';
import { type ReactNode } from 'react';
import { cn, STATUS_META, TONE_CLASSES, type StatusKey } from '../lib/tokens';

export function StatusBadge({
    status,
    size = 'md',
}: {
    status: StatusKey;
    size?: 'sm' | 'md';
}) {
    const meta = STATUS_META[status];
    const tone = TONE_CLASSES[meta.tone];
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
                size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
                tone.pill,
            )}
        >
            <span className={cn('h-1.5 w-1.5 rounded-full', tone.dot)} />
            {meta.label}
        </span>
    );
}

type ButtonProps = {
    children: ReactNode;
    variant?: 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    onClick?: () => void;
    type?: 'button' | 'submit';
    disabled?: boolean;
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;
};

export function Button({
    children,
    variant = 'primary',
    size = 'md',
    className,
    onClick,
    type = 'button',
    disabled,
    leftIcon,
    rightIcon,
}: ButtonProps) {
    const variants: Record<string, string> = {
        primary:
            'gradient-primary text-white shadow-glow-sm hover:shadow-glow border border-primary-400/30',
        secondary:
            'gradient-secondary text-white shadow-glow-secondary border border-secondary-400/30',
        tertiary:
            'gradient-tertiary text-white shadow-glow-tertiary border border-tertiary-400/30',
        ghost:
            'bg-white/5 text-neutralText border border-white/10 hover:bg-white/10',
        danger:
            'bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25',
    };
    const sizes: Record<string, string> = {
        sm: 'px-3 py-1.5 text-xs gap-1.5',
        md: 'px-4 py-2.5 text-sm gap-2',
        lg: 'px-5 py-3 text-sm gap-2',
    };
    return (
        <motion.button
            type={type}
            onClick={onClick}
            disabled={disabled}
            whileHover={{ y: disabled ? 0 : -2 }}
            whileTap={{ scale: disabled ? 1 : 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            className={cn(
                'inline-flex items-center justify-center rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                variants[variant],
                sizes[size],
                className,
            )}
        >
            {leftIcon}
            {children}
            {rightIcon}
        </motion.button>
    );
}

export function Card({
    children,
    className,
    hover = false,
    glass = true,
}: {
    children: ReactNode;
    className?: string;
    hover?: boolean;
    glass?: boolean;
}) {
    return (
        <motion.div
            whileHover={hover ? { y: -4 } : undefined}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className={cn(
                'rounded-2xl p-5',
                glass ? 'glass' : 'surface',
                hover && 'shadow-card hover:shadow-card-hover',
                className,
            )}
        >
            {children}
        </motion.div>
    );
}

export function Pill({
    children,
    tone = 'neutral',
    className,
}: {
    children: ReactNode;
    tone?: keyof typeof TONE_CLASSES | 'brand';
    className?: string;
}) {
    const map: Record<string, string> = {
        ...Object.fromEntries(
            (Object.keys(TONE_CLASSES) as (keyof typeof TONE_CLASSES)[]).map((k) => [
                k,
                TONE_CLASSES[k].pill,
            ]),
        ),
        brand: 'bg-primary-500/15 text-primary-300 border-primary-500/30',
    };
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
                map[tone],
                className,
            )}
        >
            {children}
        </span>
    );
}

export function SectionTitle({
    title,
    subtitle,
    icon,
    action,
}: {
    title: string;
    subtitle?: string;
    icon?: ReactNode;
    action?: ReactNode;
}) {
    return (
        <div className="mb-5 flex items-end justify-between gap-4">
            <div className="flex items-center gap-3">
                {icon && (
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary-500/15 text-primary-400">
                        {icon}
                    </div>
                )}
                <div>
                    <h2 className="font-display text-lg font-bold text-neutralText">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="text-sm text-muted">{subtitle}</p>
                    )}
                </div>
            </div>
            {action}
        </div>
    );
}
