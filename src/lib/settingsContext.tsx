import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export const CURRENCIES = [
    { value: 'USD', label: 'USD ($)', symbol: '$' },
    { value: 'EUR', label: 'EUR (€)', symbol: '€' },
    { value: 'GBP', label: 'GBP (£)', symbol: '£' },
    { value: 'INR', label: 'INR (₹)', symbol: '₹' },
    { value: 'JPY', label: 'JPY (¥)', symbol: '¥' },
] as const;

export const DISTANCE_UNITS = [
    { value: 'km', label: 'Kilometers (km)' },
    { value: 'mi', label: 'Miles (mi)' },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]['value'];
export type DistanceUnit = (typeof DISTANCE_UNITS)[number]['value'];

export interface AppSettings {
    currency: CurrencyCode;
    distanceUnit: DistanceUnit;
}

const STORAGE_KEY = 'transitops_settings';

function loadSettings(): AppSettings {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw) as AppSettings;
    } catch {}
    return { currency: 'USD', distanceUnit: 'km' };
}

function saveSettings(s: AppSettings) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

interface SettingsContextValue {
    settings: AppSettings;
    updateSettings: (s: AppSettings) => void;
    currencySymbol: string;
    formatMoney: (value: number) => string;
    formatDist: (value: number) => string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
    const [settings, setSettings] = useState<AppSettings>(loadSettings);

    useEffect(() => {
        saveSettings(settings);
    }, [settings]);

    const currencySymbol = CURRENCIES.find((c) => c.value === settings.currency)?.symbol ?? '$';

    function formatMoney(value: number) {
        return `${currencySymbol}${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
    }

    function formatDist(value: number) {
        if (settings.distanceUnit === 'mi') {
            return `${(value * 0.621371).toLocaleString('en-US', { maximumFractionDigits: 1 })} mi`;
        }
        return `${value.toLocaleString('en-US', { maximumFractionDigits: 0 })} km`;
    }

    function updateSettings(s: AppSettings) {
        setSettings(s);
    }

    return (
        <SettingsContext.Provider value={{ settings, updateSettings, currencySymbol, formatMoney, formatDist }}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings(): SettingsContextValue {
    const ctx = useContext(SettingsContext);
    if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
    return ctx;
}
