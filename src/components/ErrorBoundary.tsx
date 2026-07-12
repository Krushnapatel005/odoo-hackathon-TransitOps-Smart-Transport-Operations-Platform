import { Component, type ReactNode } from 'react';
import { ShieldOff, RefreshCw, ChevronDown } from 'lucide-react';

interface Props { children: ReactNode; }
interface State { error: Error | null; open: boolean; }

export class ErrorBoundary extends Component<Props, State> {
    state: State = { error: null, open: false };

    static getDerivedStateFromError(error: Error): State {
        return { error, open: false };
    }

    componentDidCatch(error: Error, info: React.ErrorInfo) {
        console.error(
            `[ErrorBoundary] ${new Date().toISOString()}\n` +
            `Message : ${error.message}\n` +
            `Component: ${info.componentStack}\n` +
            `Stack    : ${error.stack}`,
        );
    }

    render() {
        const { error, open } = this.state;
        if (!error) return this.props.children;

        const isDev = import.meta.env.DEV;

        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-neutralBg p-6 text-center">
                <div className="grid h-16 w-16 place-items-center rounded-2xl bg-red-500/10 text-red-400">
                    <ShieldOff className="h-8 w-8" />
                </div>
                <h2 className="mt-4 font-display text-xl font-bold">Something went wrong</h2>
                <p className="mt-2 max-w-sm text-sm text-muted">
                    {isDev ? error.message : 'An unexpected error occurred. Please try again or contact support.'}
                </p>

                {isDev && (
                    <div className="mt-4 w-full max-w-2xl text-left">
                        <button
                            onClick={() => this.setState((s) => ({ ...s, open: !s.open }))}
                            className="flex items-center gap-2 text-xs text-muted hover:text-neutralText"
                        >
                            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
                            {open ? 'Hide' : 'Show'} stack trace
                        </button>
                        {open && (
                            <pre className="mt-2 overflow-x-auto rounded-xl border border-white/8 bg-ink-850 p-4 text-[11px] text-red-300 whitespace-pre-wrap">
                                {error.stack}
                            </pre>
                        )}
                    </div>
                )}

                <button
                    onClick={() => {
                        this.setState({ error: null, open: false });
                        window.location.reload();
                    }}
                    className="mt-6 flex items-center gap-2 rounded-xl border border-white/8 bg-white/4 px-4 py-2.5 text-sm font-semibold transition hover:border-primary-500/30"
                >
                    <RefreshCw className="h-4 w-4" /> Retry
                </button>
            </div>
        );
    }
}
