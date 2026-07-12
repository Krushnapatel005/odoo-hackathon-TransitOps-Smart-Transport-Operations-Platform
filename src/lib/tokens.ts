// Shared design tokens & helpers for TransitOps

export type StatusKey =
    | 'available'
    | 'completed'
    | 'on_trip'
    | 'dispatched'
    | 'in_shop'
    | 'suspended'
    | 'retired'
    | 'cancelled'
    | 'error'
    | 'off_duty'
    | 'draft';

export const STATUS_META: Record<
    StatusKey,
    { label: string; tone: 'success' | 'info' | 'warning' | 'danger' | 'neutral' }
> = {
    available: { label: 'Available', tone: 'success' },
    completed: { label: 'Completed', tone: 'success' },
    on_trip: { label: 'On Trip', tone: 'info' },
    dispatched: { label: 'Dispatched', tone: 'info' },
    in_shop: { label: 'In Shop', tone: 'warning' },
    suspended: { label: 'Suspended', tone: 'warning' },
    retired: { label: 'Retired', tone: 'danger' },
    cancelled: { label: 'Cancelled', tone: 'danger' },
    error: { label: 'Error', tone: 'danger' },
    off_duty: { label: 'Off Duty', tone: 'neutral' },
    draft: { label: 'Draft', tone: 'neutral' },
};

export const TONE_CLASSES: Record<
    'success' | 'info' | 'warning' | 'danger' | 'neutral',
    { pill: string; dot: string; bar: string; text: string; soft: string }
> = {
    success: {
        pill: 'bg-secondary-500/15 text-secondary-300 border-secondary-500/30',
        dot: 'bg-secondary-400',
        bar: 'bg-secondary-500',
        text: 'text-secondary-400',
        soft: 'bg-secondary-500/10',
    },
    info: {
        pill: 'bg-primary-500/15 text-primary-300 border-primary-500/30',
        dot: 'bg-primary-400',
        bar: 'bg-primary-500',
        text: 'text-primary-400',
        soft: 'bg-primary-500/10',
    },
    warning: {
        pill: 'bg-tertiary-500/15 text-tertiary-300 border-tertiary-500/30',
        dot: 'bg-tertiary-400',
        bar: 'bg-tertiary-500',
        text: 'text-tertiary-400',
        soft: 'bg-tertiary-500/10',
    },
    danger: {
        pill: 'bg-red-500/15 text-red-300 border-red-500/30',
        dot: 'bg-red-400',
        bar: 'bg-red-500',
        text: 'text-red-400',
        soft: 'bg-red-500/10',
    },
    neutral: {
        pill: 'bg-white/8 text-gray-300 border-white/12',
        dot: 'bg-gray-400',
        bar: 'bg-gray-500',
        text: 'text-gray-400',
        soft: 'bg-white/5',
    },
};

export const VEHICLE_TYPES = ['Truck', 'Mini Van', 'Van'] as const;
export type VehicleType = (typeof VEHICLE_TYPES)[number];

export const VEHICLE_TYPE_META: Record<
    VehicleType,
    { icon: string; capacity: number }
> = {
    Truck: { icon: 'truck', capacity: 12000 },
    'Mini Van': { icon: 'car', capacity: 1500 },
    Van: { icon: 'van', capacity: 3500 },
};

export const ROLES = [
    'Fleet Manager',
    'Dispatcher',
    'Safety Officer',
    'Financial Analyst',
] as const;
export type Role = (typeof ROLES)[number];

export function cn(...parts: (string | false | null | undefined)[]) {
    return parts.filter(Boolean).join(' ');
}

export function formatCurrency(value: number, currency = '$') {
    return `${currency}${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export function formatNumber(value: number) {
    return value.toLocaleString('en-US');
}
