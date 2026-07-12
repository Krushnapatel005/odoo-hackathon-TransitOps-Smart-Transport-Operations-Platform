import { useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { AuthPage } from './components/AuthPage';
import { DashboardShell, type ViewKey } from './components/DashboardShell';
import { DashboardView } from './components/views/DashboardView';
import { FleetView } from './components/views/FleetView';
import { DriversView } from './components/views/DriversView';
import { TripsView } from './components/views/TripsView';
import { MaintenanceView } from './components/views/MaintenanceView';
import { FuelView } from './components/views/FuelView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { SettingsView } from './components/views/SettingsView';
import { HelpView } from './components/views/HelpView';
import { type Role } from './lib/tokens';
import { StoreProvider } from './lib/store';
import { RoleContext } from './lib/roleContext';
import { canAccess, getAccessibleViews } from './lib/rbac';
import { ShieldOff } from 'lucide-react';

type Screen = 'landing' | 'auth' | 'app';

export default function App() {
    const [screen, setScreen] = useState<Screen>('landing');
    const [view, setView] = useState<ViewKey>('dashboard');
    const [role, setRole] = useState<Role>('Dispatcher');

    if (screen === 'landing') {
        return <LandingPage onEnter={() => setScreen('auth')} />;
    }

    if (screen === 'auth') {
        return (
            <AuthPage
                onBack={() => setScreen('landing')}
                onLogin={(r) => {
                    setRole(r);
                    setScreen('app');
                }}
            />
        );
    }

    function handleNavigate(v: ViewKey) {
        if (!canAccess(role, v)) {
            // Redirect to first accessible view instead
            const fallback = getAccessibleViews(role)[0] ?? 'dashboard';
            setView(fallback);
        } else {
            setView(v);
        }
    }

    // If current view became disabled (e.g. after role change), redirect
    const safeView = canAccess(role, view) ? view : (getAccessibleViews(role)[0] ?? 'dashboard') as ViewKey;

    return (
        <RoleContext.Provider value={role}>
            <StoreProvider>
                <DashboardShell
                    active={safeView}
                    onNavigate={handleNavigate}
                    role={role}
                    onLogout={() => setScreen('landing')}
                >
                    {!canAccess(role, safeView) ? (
                        <AccessDenied />
                    ) : (
                        <>
                            {safeView === 'dashboard' && <DashboardView />}
                            {safeView === 'fleet' && <FleetView />}
                            {safeView === 'drivers' && <DriversView />}
                            {safeView === 'trips' && <TripsView />}
                            {safeView === 'maintenance' && <MaintenanceView />}
                            {safeView === 'fuel' && <FuelView />}
                            {safeView === 'analytics' && <AnalyticsView />}
                            {safeView === 'settings' && <SettingsView />}
                            {safeView === 'help' && <HelpView />}
                        </>
                    )}
                </DashboardShell>
            </StoreProvider>
        </RoleContext.Provider>
    );
}

function AccessDenied() {
    return (
        <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-red-500/10 text-red-400">
                <ShieldOff className="h-8 w-8" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold">Access Denied</h2>
            <p className="mt-2 text-sm text-muted">You don't have permission to view this page.</p>
        </div>
    );
}
