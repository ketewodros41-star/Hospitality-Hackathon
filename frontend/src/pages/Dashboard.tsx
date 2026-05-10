import React, { useEffect, useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import {
    Users,
    TrendingUp,
    CheckCircle2,
    AlertCircle,
    Waves,
} from 'lucide-react';
import api from '../services/api';

const KPICard = ({ title, value, change, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
            <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
                <Icon className={color.replace('bg-', 'text-')} size={24} />
            </div>
            <span className={`text-sm font-bold ${change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                {change}
            </span>
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</p>
            <h3 className="text-3xl font-bold text-[#1B2B3A] mt-1">{value}</h3>
        </div>
    </div>
);

export const Dashboard: React.FC = () => {
    const [overview, setOverview] = useState<any>(null);

    useEffect(() => {
        const load = async () => {
            const response = await api.get('/dashboard');
            setOverview(response.data);
        };
        load().catch(console.error);
    }, []);

    const kpis = overview?.kpis;

    return (
        <div className="flex min-h-screen bg-[#FDFCF9]">
            <Sidebar />
            <main className="flex-1 ml-64 p-10">
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-bold text-[#1B2B3A]">Resort Overview</h1>
                        <p className="text-gray-500 mt-1">Live resort pulse across guests, revenue, events, and operations</p>
                    </div>
                    <div className="rounded-2xl bg-[linear-gradient(135deg,#1B2B3A,#263E53)] px-5 py-4 text-white shadow-lg">
                        <p className="text-xs uppercase tracking-[0.25em] text-white/50">Lakefront Occupancy</p>
                        <div className="mt-2 flex items-center gap-3">
                            <Waves className="text-[#C5A059]" size={20} />
                            <span className="text-2xl font-black">{kpis ? `${kpis.occupancyRate.toFixed(1)}%` : '--'}</span>
                        </div>
                    </div>
                </header>

                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    <KPICard title="Active Guests" value={kpis?.activeGuests ?? '--'} change="+12.5%" icon={Users} color="bg-blue-500" />
                    <KPICard title="Daily Revenue" value={kpis ? `ETB ${Number(kpis.dailyRevenue).toLocaleString()}` : '--'} change="+8.2%" icon={TrendingUp} color="bg-emerald-500" />
                    <KPICard title="Confirmed Bookings" value={kpis?.confirmedBookings ?? '--'} change="+3.1%" icon={CheckCircle2} color="bg-[#C5A059]" />
                    <KPICard title="Pending Maintenance" value={kpis?.pendingMaintenance ?? '--'} change="-1" icon={AlertCircle} color="bg-rose-500" />
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 card h-[400px] overflow-hidden relative">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(197,160,89,0.18),transparent_35%),linear-gradient(180deg,rgba(27,43,58,0.06),rgba(27,43,58,0))]" />
                        <div className="relative flex h-full flex-col justify-between">
                            <div>
                                <h3 className="font-bold text-[#1B2B3A]">Revenue and Occupancy Storyline</h3>
                                <p className="mt-2 max-w-xl text-sm text-gray-500">Peak inventory is clustering around lake-view suites and event weekends. Concierge upsells are contributing to a cleaner yield curve.</p>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="rounded-2xl bg-white/90 p-5 shadow-sm">
                                    <p className="text-xs uppercase tracking-[0.2em] text-gray-400">Spa Upsells</p>
                                    <p className="mt-2 text-3xl font-black text-[#1B2B3A]">27</p>
                                </div>
                                <div className="rounded-2xl bg-white/90 p-5 shadow-sm">
                                    <p className="text-xs uppercase tracking-[0.2em] text-gray-400">Premium Rooms</p>
                                    <p className="mt-2 text-3xl font-black text-[#1B2B3A]">91%</p>
                                </div>
                                <div className="rounded-2xl bg-white/90 p-5 shadow-sm">
                                    <p className="text-xs uppercase tracking-[0.2em] text-gray-400">Guest Sentiment</p>
                                    <p className="mt-2 text-3xl font-black text-[#1B2B3A]">4.8</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="card h-[400px]">
                        <h4 className="font-bold text-[#1B2B3A] mb-6">Recent Activity</h4>
                        <div className="space-y-6">
                            {(overview?.recentActivity || []).map((item: any) => (
                                <div key={item.id} className="flex gap-4 items-start pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                                    <div className="w-10 h-10 rounded-full bg-[#C5A059]/10 text-[#C5A059] flex items-center justify-center shrink-0">
                                        <Users size={18} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-[#1B2B3A]">{item.title}</p>
                                        <p className="text-xs text-gray-500 mt-1">{item.description} • {item.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};
