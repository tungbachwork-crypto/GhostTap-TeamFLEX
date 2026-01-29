/**
 * ThemeToggle Component
 * Light/Dark mode toggle with smooth animation
 */

import { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
    const [isDark, setIsDark] = useState(true);

    // Initialize theme from localStorage or system preference
    useEffect(() => {
        const savedTheme = localStorage.getItem('ghosttap-theme');
        if (savedTheme) {
            setIsDark(savedTheme === 'dark');
        } else {
            // Check system preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            setIsDark(prefersDark);
        }
    }, []);

    // Apply theme to document
    useEffect(() => {
        const root = document.documentElement;
        if (isDark) {
            root.classList.add('dark');
            root.classList.remove('light');
        } else {
            root.classList.remove('dark');
            root.classList.add('light');
        }
        localStorage.setItem('ghosttap-theme', isDark ? 'dark' : 'light');
    }, [isDark]);

    const toggleTheme = () => {
        setIsDark(!isDark);
    };

    return (
        <button
            onClick={toggleTheme}
            className={`
        relative p-2 rounded-xl transition-all duration-300 group
        ${isDark
                    ? 'bg-primary-hover hover:bg-primary-surface'
                    : 'bg-light-hover hover:bg-light-surface'
                }
      `}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
            <div className="relative w-6 h-6">
                {/* Sun Icon */}
                <Sun
                    className={`
            absolute inset-0 w-6 h-6 transition-all duration-300
            ${isDark
                            ? 'opacity-0 rotate-90 scale-50'
                            : 'opacity-100 rotate-0 scale-100 text-status-warning'
                        }
          `}
                />

                {/* Moon Icon */}
                <Moon
                    className={`
            absolute inset-0 w-6 h-6 transition-all duration-300
            ${isDark
                            ? 'opacity-100 rotate-0 scale-100 text-accent-cyan'
                            : 'opacity-0 -rotate-90 scale-50'
                        }
          `}
                />
            </div>

            {/* Tooltip */}
            <span className={`
        absolute -bottom-10 left-1/2 -translate-x-1/2 px-2 py-1 text-xs rounded-lg
        opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap
        ${isDark ? 'bg-primary-surface text-text-primary' : 'bg-light-surface text-gray-800'}
        shadow-lg
      `}>
                {isDark ? 'Light Mode' : 'Dark Mode'}
            </span>
        </button>
    );
}
