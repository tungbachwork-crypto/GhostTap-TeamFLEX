/**
 * DashboardLayout Component
 * Main application layout with sidebar and navbar
 */

import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
    LayoutDashboard,
    Map,
    Upload,
    AlertTriangle,
    Settings,
    Menu,
    X,
    Shield,
    Bell
} from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/monitor', icon: Map, label: 'Live Monitor' },
    { path: '/upload', icon: Upload, label: 'Data Upload' },
    { path: '/alerts', icon: AlertTriangle, label: 'Alerts' },
    { path: '/settings', icon: Settings, label: 'Settings' },
];

export default function DashboardLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-primary-bg dark:bg-primary-bg light:bg-light-bg">
            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
        fixed top-0 left-0 h-full z-50 transition-all duration-300
        bg-primary-surface border-r border-white/10
        ${sidebarOpen ? 'w-64' : 'w-20'}
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
                {/* Logo */}
                <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-accent-blue to-accent-purple rounded-xl flex items-center justify-center">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                        {sidebarOpen && (
                            <span className="font-bold text-text-primary text-lg">
                                GhostTap
                            </span>
                        )}
                    </div>
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="hidden lg:block p-2 hover:bg-primary-hover rounded-lg transition-colors"
                    >
                        <Menu className="w-5 h-5 text-text-secondary" />
                    </button>
                    <button
                        onClick={() => setMobileMenuOpen(false)}
                        className="lg:hidden p-2 hover:bg-primary-hover rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-text-secondary" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="p-4 space-y-2">
                    {navItems.map(({ path, icon: Icon, label }) => (
                        <NavLink
                            key={path}
                            to={path}
                            onClick={() => setMobileMenuOpen(false)}
                            className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                ${isActive
                                    ? 'bg-gradient-to-r from-accent-blue to-accent-purple text-white shadow-glow-blue'
                                    : 'text-text-secondary hover:bg-primary-hover hover:text-text-primary'
                                }
                ${!sidebarOpen && 'justify-center'}
              `}
                        >
                            <Icon className="w-5 h-5 flex-shrink-0" />
                            {sidebarOpen && <span className="font-medium">{label}</span>}
                        </NavLink>
                    ))}
                </nav>

                {/* Footer */}
                {sidebarOpen && (
                    <div className="absolute bottom-4 left-4 right-4 p-4 bg-primary-bg rounded-xl">
                        <div className="text-text-secondary text-xs">
                            <div className="font-medium mb-1">GhostTap v1.0.0</div>
                            <div className="text-text-muted">Fraud Detection System</div>
                        </div>
                    </div>
                )}
            </aside>

            {/* Main Content */}
            <div className={`
        transition-all duration-300
        ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'}
      `}>
                {/* Top Navbar */}
                <header className="h-16 bg-primary-surface border-b border-white/10 flex items-center justify-between px-4 lg:px-6">
                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMobileMenuOpen(true)}
                        className="lg:hidden p-2 hover:bg-primary-hover rounded-lg transition-colors"
                    >
                        <Menu className="w-5 h-5 text-text-secondary" />
                    </button>

                    {/* Search Bar (Placeholder) */}
                    <div className="hidden md:flex flex-1 max-w-md mx-4">
                        <input
                            type="text"
                            placeholder="Search transactions..."
                            className="w-full px-4 py-2 bg-primary-bg border border-white/10 rounded-xl text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-blue transition-colors"
                        />
                    </div>

                    {/* Right Actions */}
                    <div className="flex items-center gap-3">
                        {/* Notifications */}
                        <button className="relative p-2 hover:bg-primary-hover rounded-xl transition-colors">
                            <Bell className="w-5 h-5 text-text-secondary" />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-status-threat rounded-full"></span>
                        </button>

                        {/* Theme Toggle */}
                        <ThemeToggle />

                        {/* User Avatar */}
                        <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-white/10">
                            <div className="text-right">
                                <div className="text-text-primary text-sm font-medium">Analyst</div>
                                <div className="text-text-muted text-xs">SOC Team</div>
                            </div>
                            <div className="w-10 h-10 bg-gradient-to-br from-accent-blue to-accent-cyan rounded-full flex items-center justify-center">
                                <span className="text-white font-bold">A</span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="p-4 lg:p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
