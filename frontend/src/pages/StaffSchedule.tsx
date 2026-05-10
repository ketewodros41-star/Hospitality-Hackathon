import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { Calendar, Sparkles, Clock, CheckCircle2, TrendingUp } from 'lucide-react';
import { Button } from '../components/common/Button';
import api from '../services/api';

export const StaffSchedule: React.FC = () => {
    const [optimization, setOptimization] = useState<any>(null);
    const [baseSchedule, setBaseSchedule] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        api.get('/staff').then((res) => setBaseSchedule(res.data)).catch(console.error);
    }, []);

    const handleOptimize = async () => {
        setIsLoading(true);
        try {
            const res = await api.post('/staff/optimize');
            setOptimization(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-[#FDFCF9]">
            <Sidebar />
            <main className="flex-1 ml-64 p-10">
                <header className="flex justify-between items-end mb-10">
                    <div>
                        <h1 className="text-3xl font-bold text-[#1B2B3A]">Staff Scheduling</h1>
                        <p className="text-gray-500 mt-1">AI-optimized shift management based on occupancy</p>
                    </div>
                    <Button onClick={handleOptimize} isLoading={isLoading} className="gap-2">
                        <Sparkles size={20} />
                        Run AI Optimizer
                    </Button>
                </header>

                {optimization && (
                    <section className="animate-in fade-in slide-in-from-top-4 duration-500 mb-10">
                        <div className="bg-[#C5A059]/5 border border-[#C5A059]/20 rounded-2xl p-6 flex flex-col md:flex-row gap-8 items-center">
                            <div className="flex-1 space-y-2 text-center md:text-left">
                                <div className="flex items-center gap-2 text-[#C5A059] font-bold uppercase tracking-wider text-xs">
                                    <TrendingUp size={14} />
                                    AI Optimization Report
                                </div>
                                <p className="text-lg font-semibold text-[#1B2B3A]">{optimization.summary}</p>
                            </div>
                            <div className="w-[1px] h-12 bg-[#C5A059]/20 hidden md:block" />
                            <div className="text-center">
                                <p className="text-sm text-gray-500 font-medium">Optimization Score</p>
                                <p className="text-4xl font-black text-[#C5A059]">{optimization.optimizationScore}%</p>
                            </div>
                        </div>
                    </section>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <section className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="font-bold text-[#1B2B3A]">Weekly Roster</h3>
                            <div className="flex gap-2">
                                <span className="px-3 py-1 bg-gray-50 rounded-lg text-xs font-medium text-gray-500">April 3 - April 9</span>
                            </div>
                        </div>

                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                                    <th className="px-6 py-4 font-bold">Staff Member</th>
                                    <th className="px-6 py-4 font-bold">Role</th>
                                    <th className="px-6 py-4 font-bold">Shift Start</th>
                                    <th className="px-6 py-4 font-bold">Shift End</th>
                                    <th className="px-6 py-4 font-bold">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {(optimization?.suggestedShifts || baseSchedule || []).map((shift: any, i: number) => (
                                    <tr key={i} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-[#1B2B3A]">{shift.staffName}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-gray-600">{shift.role}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <Clock size={14} className="text-gray-400" />
                                                {new Date(shift.shiftStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {new Date(shift.shiftEnd).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 uppercase">
                                                <CheckCircle2 size={14} />
                                                Scheduled
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>

                    <aside className="space-y-6">
                        <div className="card">
                            <h4 className="font-bold text-[#1B2B3A] mb-4">Operations Insights</h4>
                            <div className="space-y-4">
                                <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                                    <p className="text-xs font-bold text-amber-800 uppercase mb-1">Peak Demand Alert</p>
                                    <p className="text-sm text-amber-900 leading-relaxed">Occupancy spiked from 65% to 84%. Reallocating Front Desk support from 11AM - 2PM.</p>
                                </div>
                                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                                    <p className="text-xs font-bold text-emerald-800 uppercase mb-1">Efficiency Gain</p>
                                    <p className="text-sm text-emerald-900 leading-relaxed">Optimized routes reduced Housekeeping time by 22 mins per floor.</p>
                                </div>
                            </div>
                        </div>

                        <div className="card bg-[#1B2B3A] text-white overflow-hidden relative">
                            <div className="relative z-10">
                                <h4 className="font-bold mb-2">Scheduling Stats</h4>
                                <div className="flex items-end gap-3 mt-4">
                                    <span className="text-4xl font-black text-[#C5A059]">28</span>
                                    <span className="text-sm text-gray-400 mb-1">Active Shifts Today</span>
                                </div>
                            </div>
                            <div className="absolute -right-10 -bottom-10 opacity-10 rotate-12">
                                <Calendar size={160} />
                            </div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
};
