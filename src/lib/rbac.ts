import type { Role } from './tokens';
import type { ViewKey } from '../components/DashboardShell';

export type Permission = 'full' | 'view' | 'disabled';

type PermissionMatrix = Record<Role, Partial<Record<ViewKey, Permission>>>;

const MATRIX: PermissionMatrix = {
    'Fleet Manager': {
        dashboard: 'full',
        fleet: 'full',
        drivers: 'full',
        trips: 'full',
        maintenance: 'full',
        analytics: 'full',
        settings: 'full',
        fuel: 'view',
    },
    'Dispatcher': {
        dashboard: 'view',
        fleet: 'view',
        drivers: 'view',
        trips: 'full',
        maintenance: 'view',
        analytics: 'view',
        settings: 'view',
        fuel: 'disabled',
    },
    'Safety Officer': {
        dashboard: 'view',
        fleet: 'view',
        drivers: 'full',
        trips: 'view',
        maintenance: 'full',
        analytics: 'view',
        settings: 'view',
        fuel: 'disabled',
    },
    'Financial Analyst': {
        dashboard: 'view',
        fleet: 'view',
        drivers: 'disabled',
        trips: 'view',
        maintenance: 'view',
        analytics: 'full',
        settings: 'view',
        fuel: 'full',
    },
};

export function getPermission(role: Role, view: ViewKey): Permission {
    return MATRIX[role]?.[view] ?? 'view';
}

export function canAccess(role: Role, view: ViewKey): boolean {
    return getPermission(role, view) !== 'disabled';
}

export function hasFullAccess(role: Role, view: ViewKey): boolean {
    return getPermission(role, view) === 'full';
}

export function getAccessibleViews(role: Role): ViewKey[] {
    return (Object.keys(MATRIX[role]) as ViewKey[]).filter(
        (v) => MATRIX[role][v] !== 'disabled',
    );
}
