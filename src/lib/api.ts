/**
 * TransitOps API Client
 * Typed fetch wrapper that calls the Express backend.
 * Falls back gracefully if VITE_API_URL is not configured.
 */

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

// ─── Token helpers ────────────────────────────────────────────────────────────

function getToken(): string | null {
    return localStorage.getItem('transitops_token');
}

export function setToken(token: string) {
    localStorage.setItem('transitops_token', token);
}

export function clearToken() {
    localStorage.removeItem('transitops_token');
}

// ─── Core fetch wrapper ───────────────────────────────────────────────────────

async function apiFetch<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const token = getToken();
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers as Record<string, string>),
    };

    const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

    if (!res.ok) {
        const body = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(body?.error ?? `HTTP ${res.status}`);
    }

    if (res.status === 204) return undefined as T;
    return res.json() as Promise<T>;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    user: { id: string; email: string; name: string; role: string };
}

export const authApi = {
    login: (email: string, password: string) =>
        apiFetch<LoginResponse>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),
    register: (data: { email: string; password: string; name: string; role: string }) =>
        apiFetch<{ id: string; email: string; name: string; role: string }>('/auth/register', {
            method: 'POST',
            body: JSON.stringify(data),
        }),
    refresh: (refreshToken: string) =>
        apiFetch<{ accessToken: string }>('/auth/refresh', {
            method: 'POST',
            body: JSON.stringify({ refreshToken }),
        }),
};

// ─── Vehicles ─────────────────────────────────────────────────────────────────

export const vehiclesApi = {
    list: (params?: { type?: string; status?: string; search?: string }) => {
        const qs = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
        return apiFetch<unknown[]>(`/vehicles${qs}`);
    },
    get: (id: string) => apiFetch<unknown>(`/vehicles/${id}`),
    create: (data: unknown) =>
        apiFetch<unknown>('/vehicles', { method: 'POST', body: JSON.stringify(data) }),
    updateStatus: (id: string, status: string) =>
        apiFetch<unknown>(`/vehicles/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status }),
        }),
    delete: (id: string) => apiFetch<void>(`/vehicles/${id}`, { method: 'DELETE' }),
};

// ─── Drivers ──────────────────────────────────────────────────────────────────

export const driversApi = {
    list: (search?: string) => {
        const qs = search ? `?search=${encodeURIComponent(search)}` : '';
        return apiFetch<unknown[]>(`/drivers${qs}`);
    },
    get: (id: string) => apiFetch<unknown>(`/drivers/${id}`),
    create: (data: unknown) =>
        apiFetch<unknown>('/drivers', { method: 'POST', body: JSON.stringify(data) }),
    suspend: (id: string) =>
        apiFetch<unknown>(`/drivers/${id}/suspend`, { method: 'PATCH' }),
    reinstate: (id: string) =>
        apiFetch<unknown>(`/drivers/${id}/reinstate`, { method: 'PATCH' }),
    delete: (id: string) => apiFetch<void>(`/drivers/${id}`, { method: 'DELETE' }),
};

// ─── Trips ────────────────────────────────────────────────────────────────────

export const tripsApi = {
    list: (status?: string) => {
        const qs = status ? `?status=${status}` : '';
        return apiFetch<unknown[]>(`/trips${qs}`);
    },
    get: (id: string) => apiFetch<unknown>(`/trips/${id}`),
    create: (data: unknown) =>
        apiFetch<unknown>('/trips', { method: 'POST', body: JSON.stringify(data) }),
    dispatch: (id: string) =>
        apiFetch<unknown>(`/trips/${id}/dispatch`, { method: 'PATCH' }),
    complete: (id: string) =>
        apiFetch<unknown>(`/trips/${id}/complete`, { method: 'PATCH' }),
    cancel: (id: string) =>
        apiFetch<unknown>(`/trips/${id}/cancel`, { method: 'PATCH' }),
};

// ─── Maintenance ──────────────────────────────────────────────────────────────

export const maintenanceApi = {
    list: () => apiFetch<unknown[]>('/maintenance'),
    create: (data: unknown) =>
        apiFetch<unknown>('/maintenance', { method: 'POST', body: JSON.stringify(data) }),
    updateStatus: (id: string, status: string) =>
        apiFetch<unknown>(`/maintenance/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status }),
        }),
};

// ─── Fuel & Expenses ──────────────────────────────────────────────────────────

export const fuelApi = {
    getLogs: () => apiFetch<unknown[]>('/fuel/logs'),
    createLog: (data: unknown) =>
        apiFetch<unknown>('/fuel/logs', { method: 'POST', body: JSON.stringify(data) }),
    getExpenses: () => apiFetch<unknown[]>('/fuel/expenses'),
    createExpense: (data: unknown) =>
        apiFetch<unknown>('/fuel/expenses', { method: 'POST', body: JSON.stringify(data) }),
    getSummary: () =>
        apiFetch<{ totalFuel: number; totalExpenses: number; totalOperationalCost: number; totalLiters: number }>('/fuel/summary'),
};

// ─── Analytics ────────────────────────────────────────────────────────────────

export const analyticsApi = {
    getKpis: () =>
        apiFetch<{
            fleet: { total: number; activeVehicles: number; availableVehicles: number; inMaintenance: number; utilization: number };
            trips: { active: number; pending: number; completed: number; total: number };
            drivers: { onDuty: number; total: number; avgSafetyRating: number };
            costs: { fuel: number; expenses: number; maintenance: number; total: number };
        }>('/analytics/kpis'),
    getVehicleCosts: () => apiFetch<unknown[]>('/analytics/vehicle-costs'),
};

// ─── Health ───────────────────────────────────────────────────────────────────

export const checkHealth = () =>
    apiFetch<{ status: string; timestamp: string }>('/health').catch(() => null);
