import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../lib/tokens';

export function AnimatedNumber({
    value,
    decimals = 0,
    prefix = '',
    suffix = '',
    duration = 1.1,
}: {
    value: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
    duration?: number;
}) {
    const count = useMotionValue(0);
    const rounded = useTransform(count, (v) =>
        `${prefix}${v.toLocaleString('en-US', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
        })}${suffix}`,
    );
    const ref = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        const controls = animate(count, value, {
            duration,
            ease: [0.16, 1, 0.3, 1],
        });
        return controls.stop;
    }, [value, duration, count]);

    useEffect(() => {
        return rounded.on('change', (latest) => {
            if (ref.current) ref.current.textContent = latest;
        });
    }, [rounded]);

    return <span ref={ref}>{prefix}0{suffix}</span>;
}

export function ProgressRing({
    value,
    size = 120,
    stroke = 10,
    tone = '#3B82F6',
    label,
    sublabel,
}: {
    value: number;
    size?: number;
    stroke?: number;
    tone?: string;
    label?: string;
    sublabel?: string;
}) {
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const [display, setDisplay] = useState(0);

    useEffect(() => {
        const controls = animate(0, value, {
            duration: 1.2,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (v) => setDisplay(v),
        });
        return () => controls.stop();
    }, [value]);

    const offset = circumference - (display / 100) * circumference;

    return (
        <div className="relative grid place-items-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth={stroke}
                    fill="none"
                />
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={tone}
                    strokeWidth={stroke}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    style={{ filter: `drop-shadow(0 0 6px ${tone}66)` }}
                />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                    <div className="font-display text-2xl font-bold text-neutralText">
                        {Math.round(display)}%
                    </div>
                    {label && <div className="text-[11px] text-muted">{label}</div>}
                    {sublabel && <div className="text-[10px] text-muted/70">{sublabel}</div>}
                </div>
            </div>
        </div>
    );
}

export function ProgressBar({
    value,
    tone = 'bg-primary-500',
    className,
    showValue = false,
    height = 'h-2',
}: {
    value: number;
    tone?: string;
    className?: string;
    showValue?: boolean;
    height?: string;
}) {
    return (
        <div className={cn('flex items-center gap-3', className)}>
            <div className={cn('flex-1 overflow-hidden rounded-full bg-white/8', height)}>
                <motion.div
                    className={cn('h-full rounded-full', tone)}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${value}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                />
            </div>
            {showValue && (
                <span className="w-10 text-right text-xs font-semibold text-neutralText">
                    {value}%
                </span>
            )}
        </div>
    );
}

export function Skeleton({ className }: { className?: string }) {
    return <div className={cn('skeleton rounded-lg', className)} />;
}

export function StatDot({ tone }: { tone: string }) {
    return (
        <span
            className={cn('inline-block h-2 w-2 rounded-full', tone)}
        />
    );
}
