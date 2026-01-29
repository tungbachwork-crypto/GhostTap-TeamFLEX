/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                // Cybersecurity SOC Dark Mode Theme
                primary: {
                    bg: '#0B1437',       // Deep Navy - Background
                    surface: '#111C44',  // Light Navy - Cards/Surfaces
                    hover: '#1B2559',    // Hover state
                },
                text: {
                    primary: '#FFFFFF',   // Primary text
                    secondary: '#A3AED0', // Secondary text / muted
                    muted: '#718096',     // Very muted text
                },
                status: {
                    threat: '#E31A1A',    // Neon Red - Anomaly/Threat
                    safe: '#01B574',      // Emerald Green - Safe
                    warning: '#FFB547',   // Amber - Warning
                },
                accent: {
                    blue: '#4318FF',      // Accent blue
                    cyan: '#00D1FF',      // Accent cyan
                    purple: '#7551FF',    // Accent purple
                },
                // Light mode colors
                light: {
                    bg: '#F4F7FE',
                    surface: '#FFFFFF',
                    hover: '#E9EDF7',
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            boxShadow: {
                'glow-red': '0 0 20px rgba(227, 26, 26, 0.5)',
                'glow-green': '0 0 20px rgba(1, 181, 116, 0.5)',
                'glow-blue': '0 0 20px rgba(67, 24, 255, 0.4)',
                'card': '0 4px 24px rgba(0, 0, 0, 0.25)',
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'pulse-threat': 'threatPulse 1.5s ease-in-out infinite',
                'fade-in': 'fadeIn 0.3s ease-in-out',
                'slide-up': 'slideUp 0.3s ease-out',
            },
            keyframes: {
                threatPulse: {
                    '0%, 100%': {
                        boxShadow: '0 0 5px rgba(227, 26, 26, 0.5)',
                        borderColor: 'rgba(227, 26, 26, 0.5)'
                    },
                    '50%': {
                        boxShadow: '0 0 25px rgba(227, 26, 26, 0.8)',
                        borderColor: 'rgba(227, 26, 26, 1)'
                    },
                },
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
            },
            borderRadius: {
                'xl': '1rem',
                '2xl': '1.5rem',
            },
        },
    },
    plugins: [],
}
