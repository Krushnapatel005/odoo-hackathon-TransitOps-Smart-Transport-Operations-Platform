/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    theme: {
        extend: {
            colors: {
                // Brand palette (user-specified)
                primary: {
                    DEFAULT: '#3B82F6',
                    50: '#EFF6FF',
                    100: '#DBEAFE',
                    200: '#BFDBFE',
                    300: '#93C5FD',
                    400: '#60A5FA',
                    500: '#3B82F6',
                    600: '#2563EB',
                    700: '#1D4ED8',
                    800: '#1E40AF',
                    900: '#1E3A8A',
                },
                secondary: {
                    DEFAULT: '#10B981',
                    50: '#ECFDF5',
                    100: '#D1FAE5',
                    200: '#A7F3D0',
                    300: '#6EE7B7',
                    400: '#34D399',
                    500: '#10B981',
                    600: '#059669',
                    700: '#047857',
                    800: '#065F46',
                    900: '#064E3B',
                },
                tertiary: {
                    DEFAULT: '#F59E0B',
                    50: '#FFFBEB',
                    100: '#FEF3C7',
                    200: '#FDE68A',
                    300: '#FCD34D',
                    400: '#FBBF24',
                    500: '#F59E0B',
                    600: '#D97706',
                    700: '#B45309',
                    800: '#92400E',
                    900: '#78350F',
                },
                neutralText: '#F8FAFC',
                neutralBg: '#0F1115',
                // Surface tokens
                ink: {
                    950: '#0B0D10',
                    900: '#0F1115',
                    850: '#14161B',
                    800: '#18181B',
                    750: '#1C1F24',
                    700: '#27272A',
                    600: '#2D3036',
                    500: '#3F434B',
                    400: '#52565E',
                },
                muted: '#9CA3AF',
            },
            fontFamily: {
                sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
                display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                glow: '0 0 24px -6px rgba(59, 130, 246, 0.45)',
                'glow-sm': '0 0 12px -4px rgba(59, 130, 246, 0.5)',
                'glow-secondary': '0 0 24px -6px rgba(16, 185, 129, 0.4)',
                'glow-tertiary': '0 0 24px -6px rgba(245, 158, 11, 0.4)',
                card: '0 10px 30px -12px rgba(0, 0, 0, 0.7)',
                'card-hover': '0 18px 40px -16px rgba(59, 130, 246, 0.35)',
                float: '0 20px 50px -20px rgba(0, 0, 0, 0.8)',
            },
            backgroundImage: {
                'grid-faint':
                    'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
                'radial-primary':
                    'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(59,130,246,0.18), transparent 60%)',
                'radial-secondary':
                    'radial-gradient(ellipse 60% 50% at 90% 10%, rgba(16,185,129,0.12), transparent 60%)',
            },
            keyframes: {
                'fade-in': {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                'slide-up': {
                    '0%': { opacity: '0', transform: 'translateY(12px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-1000px 0' },
                    '100%': { backgroundPosition: '1000px 0' },
                },
                float: {
                    '0%,100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-8px)' },
                },
                'pulse-ring': {
                    '0%': { transform: 'scale(0.9)', opacity: '0.7' },
                    '70%': { transform: 'scale(1.3)', opacity: '0' },
                    '100%': { transform: 'scale(1.3)', opacity: '0' },
                },
            },
            animation: {
                'fade-in': 'fade-in 0.4s ease-out',
                'slide-up': 'slide-up 0.5s ease-out',
                shimmer: 'shimmer 2s infinite linear',
                float: 'float 6s ease-in-out infinite',
                'pulse-ring': 'pulse-ring 2.4s ease-out infinite',
            },
        },
    },
    plugins: [],
};
