import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    Calendar,
    Bed,
    Settings,
    LogOut,
    Sparkles,
    TrendingUp,
    CreditCard,
    Code,
    Smartphone
} from 'lucide-react';

export const Sidebar: React.FC = () => {
    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: Bed, label: 'Reservations', path: '/reservations' },
        { icon: Users, label: 'Guest Profiles', path: '/guests' },
        { icon: Calendar, label: 'Events & Plans', path: '/events' },
        { icon: Sparkles, label: 'AI Concierge', path: '/ai' },
        { icon: Calendar, label: 'Staff Schedule', path: '/staff' },
        { icon: TrendingUp, label: 'Revenue', path: '/revenue' },
        { icon: CreditCard, label: 'Billing', path: '/billing' },
        { icon: Settings, label: 'Maintenance', path: '/maintenance' },
        { icon: Code, label: 'API Gateway', path: '/developer' },
        { icon: Smartphone, label: 'Guest Portal', path: '/portal/RSV-9942' },
    ];

    return (
        <div className="w-64 h-screen bg-[#1B2B3A] text-white flex flex-col fixed left-0 top-0">
            <div className="p-8">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#C5A059] flex items-center justify-center text-white font-bold text-xl">
                        T
                    </div>
                    <span className="text-xl font-bold tracking-tight">TENET</span>
                </div>
            </div>

            <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
              ${isActive
                                ? 'bg-[#C5A059] text-white shadow-lg shadow-gold/20'
                                : 'text-gray-400 hover:bg-white/5 hover:text-white'}
            `}
                    >
                        <item.icon size={20} />
                        <span className="font-medium">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 mt-auto border-t border-white/5">
                <button
                    onClick={() => {
                        localStorage.clear();
                        window.location.href = '/login';
                    }}
                    className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
                >
                    <LogOut size={20} />
                    <span className="font-medium">Sign Out</span>
                </button>
            </div>
        </div>
    );
};
