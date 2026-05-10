import React, { useEffect, useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { TrendingUp, DollarSign, PieChart, ArrowUpRight, ArrowDownRight, Activity, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../components/common/Modal';
import { Button } from '../components/common/Button';
import api from '../services/api';

const MetricCard = ({ label, value, trend, trendValue, icon: Icon, color }: any) => (
    <div className="card">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-2xl ${color} bg-opacity-10`}>
                <Icon className={color.replace('bg-', 'text-')} size={24} />
            </div>
            <div className={`flex items-center gap-1 text-xs font-bold ${trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
                {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {trendValue}
            </div>
        </div>
        <p className="text-gray-500 text-sm font-medium">{label}</p>
        <h3 className="text-3xl font-black text-[#1B2B3A] mt-1">{value}</h3>
    </div>
);

export const Revenue: React.FC = () => {
    const navigate = useNavigate();
    const [summary, setSummary] = useState<any>(null);
    const [showParams, setShowParams] = useState(false);

    useEffect(() => {
        api.get('/finance/revenue').then((response) => setSummary(response.data)).catch(console.error);
    }, []);

    return (
        <div className="flex min-h-screen bg-[#FDFCF9]">
            <Sidebar />
            <main className="flex-1 ml-64 p-10">
                <header className="flex justify-between items-end mb-10">
                    <div>
                        <h1 className="text-3xl font-bold text-[#1B2B3A]">Revenue & Yield</h1>
                        <p className="text-gray-500 mt-1">Financial performance and dynamic pricing analytics across resort inventory</p>
                    </div>
                    <div className="flex bg-gray-100 p-1 rounded-xl">
                        <button className="px-4 py-2 bg-white rounded-lg shadow-sm text-sm font-bold text-[#C5A059]">Yield Analysis</button>
                        <button className="px-4 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-200 transition-all" onClick={() => navigate('/billing')}>Billing</button>
                    </div>
                </header>

                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    <MetricCard label="Net Revenue" value={summary ? `ETB ${Math.round(summary.netRevenue).toLocaleString()}` : '--'} trend="up" trendValue="+14.2%" icon={DollarSign} color="bg-[#C5A059]" />
                    <MetricCard label="ADR (Avg Daily Rate)" value={summary ? `ETB ${Math.round(summary.adr).toLocaleString()}` : '--'} trend="up" trendValue="+4.8%" icon={TrendingUp} color="bg-emerald-500" />
                    <MetricCard label="RevPAR" value={summary ? `ETB ${Math.round(summary.revpar).toLocaleString()}` : '--'} trend="down" trendValue="-2.1%" icon={Activity} color="bg-blue-500" />
                    <MetricCard label="Yield Efficiency" value={summary ? `${summary.yieldEfficiency}%` : '--'} trend="up" trendValue="+0.5%" icon={PieChart} color="bg-violet-500" />
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 card min-h-[400px] flex flex-col">
                        <div className="flex justify-between items-center mb-10">
                            <h3 className="font-bold text-[#1B2B3A] flex items-center gap-2"><TrendingUp className="text-[#C5A059]" size={20} />Yield Curve vs. Occupancy</h3>
                            <div className="flex gap-4">
                                <div className="flex items-center gap-2 text-xs text-gray-400"><div className="w-3 h-3 rounded-full bg-[#C5A059]" /> Price</div>
                                <div className="flex items-center gap-2 text-xs text-gray-400"><div className="w-3 h-3 rounded-full bg-[#1B2B3A]" /> Occupancy</div>
                            </div>
                        </div>
                        <div className="flex-1 rounded-[28px] bg-[linear-gradient(135deg,rgba(197,160,89,0.18),rgba(27,43,58,0.04))] p-8">
                            <div className="grid h-full grid-cols-5 gap-4 items-end">
                                {[56, 73, 68, 88, 81].map((value, index) => (
                                    <div key={index} className="space-y-3">
                                        <div className="w-full rounded-t-3xl bg-[#1B2B3A] opacity-10" style={{ height: `${value + 30}px` }} />
                                        <div className="w-full rounded-t-3xl bg-[#C5A059]" style={{ height: `${value}px` }} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="card bg-[#1B2B3A] text-white">
                        <h3 className="font-bold flex items-center gap-2 mb-8"><Layers className="text-[#C5A059]" size={20} />Dynamic Pricing Alerts</h3>
                        <div className="space-y-6">
                            {(summary?.alerts || []).map((alert: any, i: number) => (
                                <div key={i} className="pb-6 border-b border-white/5 last:border-0 last:pb-0">
                                    <div className="flex justify-between items-center mb-2">
                                        <p className="text-xs font-black text-[#C5A059] uppercase tracking-widest">{alert.type}</p>
                                        <span className="text-[10px] font-bold opacity-50">{alert.status}</span>
                                    </div>
                                    <p className="text-sm opacity-80 leading-relaxed">{alert.msg}</p>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-8 py-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-sm font-bold transition-all" onClick={() => setShowParams(true)}>
                            Yield Parameters Config
                        </button>
                    </div>
                </div>

                <Modal isOpen={showParams} onClose={() => setShowParams(false)} title="Yield Parameters" subtitle="Current pricing levers driving the engine." actions={<Button onClick={() => setShowParams(false)}>Close</Button>}>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="rounded-2xl bg-[#1B2B3A] p-5 text-white"><p className="text-xs uppercase tracking-[0.2em] text-white/50">Occupancy Weight</p><p className="mt-2 text-3xl font-black">0.42</p></div>
                        <div className="rounded-2xl bg-[#F7F2E7] p-5"><p className="text-xs uppercase tracking-[0.2em] text-gray-400">Event Surge</p><p className="mt-2 text-3xl font-black text-[#1B2B3A]">+25%</p></div>
                        <div className="rounded-2xl bg-white border border-[#E8DCC4] p-5"><p className="text-xs uppercase tracking-[0.2em] text-gray-400">Floor Rate</p><p className="mt-2 text-3xl font-black text-[#1B2B3A]">90%</p></div>
                    </div>
                </Modal>
            </main>
        </div>
    );
};
