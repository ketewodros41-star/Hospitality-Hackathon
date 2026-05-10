import React, { useEffect, useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { AlertTriangle, Package, Wrench, ChevronRight, ArrowUpRight, ShieldAlert, Archive } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import api from '../services/api';

export const Maintenance: React.FC = () => {
    const [data, setData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showInventory, setShowInventory] = useState(false);
    const [showIssue, setShowIssue] = useState(false);
    const [showPlanner, setShowPlanner] = useState(false);
    const [form, setForm] = useState({ item: '', location: '', priority: 'medium', description: '' });

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/maintenance');
            setData(res.data);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData().catch(console.error);
    }, []);

    const submitIssue = async () => {
        await api.post('/maintenance/issues', form);
        setForm({ item: '', location: '', priority: 'medium', description: '' });
        setShowIssue(false);
        await fetchData();
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'critical': return 'bg-rose-500';
            case 'low_stock': return 'bg-amber-500';
            case 'scheduled': return 'bg-blue-500';
            default: return 'bg-gray-500';
        }
    };

    return (
        <div className="flex min-h-screen bg-[#FDFCF9]">
            <Sidebar />
            <main className="flex-1 ml-64 p-10">
                <header className="flex justify-between items-end mb-10">
                    <div>
                        <h1 className="text-3xl font-bold text-[#1B2B3A]">Maintenance & Inventory</h1>
                        <p className="text-gray-500 mt-1">Real-time alerts, stock visibility, and team planning across the property</p>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" className="gap-2" onClick={() => setShowInventory(true)}>
                            <Archive size={18} />
                            Full Inventory
                        </Button>
                        <Button className="gap-2" onClick={() => setShowIssue(true)}>
                            <Wrench size={18} />
                            Log Issue
                        </Button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <section className="lg:col-span-2 space-y-6">
                        <div className="card border-l-4 border-rose-500">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-bold text-[#1B2B3A] flex items-center gap-2"><ShieldAlert className="text-rose-500" size={20} />Active Maintenance Alerts</h3>
                                <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold uppercase">{data?.alerts?.length || 0} Open</span>
                            </div>

                            <div className="space-y-4">
                                {isLoading ? <p className="text-sm text-gray-400">Loading alerts...</p> : data?.alerts?.map((alert: any) => (
                                    <div key={alert.id} className="p-4 bg-gray-50 rounded-xl flex items-center justify-between group hover:bg-[#1B2B3A] hover:text-white transition-all cursor-pointer" onClick={() => setForm({ item: alert.item, location: alert.location, priority: alert.priority, description: alert.description })}>
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-lg ${getStatusColor(alert.status)} bg-opacity-10 flex items-center justify-center shrink-0`}>
                                                <AlertTriangle className={getStatusColor(alert.status).replace('bg-', 'text-')} size={18} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm">{alert.item}</p>
                                                <p className="text-xs opacity-60">{alert.location} • {alert.description}</p>
                                            </div>
                                        </div>
                                        <ChevronRight className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" size={18} />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="card">
                            <h3 className="font-bold text-[#1B2B3A] mb-6 flex items-center gap-2"><Package className="text-[#C5A059]" size={20} />Inventory Levels</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {data?.inventory?.map((inv: any, i: number) => (
                                    <div key={i} className="p-4 border border-gray-100 rounded-xl space-y-2">
                                        <div className="flex justify-between items-start">
                                            <p className="text-sm font-bold text-gray-700">{inv.item}</p>
                                            <ArrowUpRight className="text-gray-300" size={16} />
                                        </div>
                                        <div className="flex items-end justify-between">
                                            <div className="space-y-1">
                                                <p className="text-2xl font-black text-[#1B2B3A]">{inv.stock}</p>
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{inv.unit}</p>
                                            </div>
                                            <div className="text-right">
                                                <div className="h-1.5 w-24 bg-gray-100 rounded-full overflow-hidden">
                                                    <div className={`h-full ${inv.stock < inv.minThreshold ? 'bg-amber-500' : 'bg-[#C5A059]'}`} style={{ width: `${Math.min((inv.stock / inv.minThreshold) * 50, 100)}%` }} />
                                                </div>
                                                <p className="text-[10px] mt-1 font-medium text-gray-400">Min: {inv.minThreshold}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    <aside className="space-y-6">
                        <div className="card bg-[#1B2B3A] text-white">
                            <h4 className="font-bold mb-4 opacity-80 uppercase tracking-widest text-xs">Sustainability Index</h4>
                            <div className="space-y-6">
                                <div className="flex justify-between items-center"><span className="text-sm">Solar Efficiency</span><span className="text-[#C5A059] font-bold">92%</span></div>
                                <div className="flex justify-between items-center"><span className="text-sm">Water Recycling</span><span className="text-[#C5A059] font-bold">78.4%</span></div>
                                <div className="h-1 bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-[#C5A059] w-[86%]" /></div>
                            </div>
                        </div>

                        <div className="card border-dashed border-2 border-gray-200 bg-transparent flex flex-col items-center justify-center p-10 text-center space-y-4">
                            <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center text-gray-300"><Wrench size={32} /></div>
                            <div>
                                <h4 className="font-bold text-gray-400">Schedule Review</h4>
                                <p className="text-xs text-gray-400 mt-1">Audit regular maintenance tasks for the upcoming month.</p>
                            </div>
                            <Button variant="ghost" className="text-xs font-bold uppercase tracking-widest" onClick={() => setShowPlanner(true)}>Open Planner</Button>
                        </div>
                    </aside>
                </div>

                <Modal isOpen={showInventory} onClose={() => setShowInventory(false)} title="Inventory Ledger" subtitle="Full supply posture for guest experience and engineering." actions={<Button onClick={() => setShowInventory(false)}>Close</Button>}>
                    <div className="space-y-3">
                        {data?.inventory?.map((item: any) => (
                            <div key={item.item} className="flex items-center justify-between rounded-2xl border border-[#E8DCC4] bg-white px-5 py-4">
                                <div>
                                    <p className="font-bold text-[#1B2B3A]">{item.item}</p>
                                    <p className="text-xs text-gray-400">Threshold: {item.minThreshold} {item.unit}</p>
                                </div>
                                <p className="text-lg font-black text-[#C5A059]">{item.stock} {item.unit}</p>
                            </div>
                        ))}
                    </div>
                </Modal>

                <Modal isOpen={showIssue} onClose={() => setShowIssue(false)} title="Log Maintenance Issue" subtitle="Create an actionable maintenance alert for the on-site team." actions={<><Button variant="ghost" onClick={() => setShowIssue(false)}>Cancel</Button><Button onClick={submitIssue}>Save Issue</Button></>}>
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Item" value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} />
                        <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                        <Input label="Priority" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} />
                        <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="col-span-2" />
                    </div>
                </Modal>

                <Modal isOpen={showPlanner} onClose={() => setShowPlanner(false)} title="Maintenance Planner" subtitle="Upcoming preventive maintenance blocks." actions={<Button onClick={() => setShowPlanner(false)}>Close</Button>}>
                    <div className="space-y-3">
                        {data?.planner?.map((entry: any) => (
                            <div key={entry.id} className="rounded-2xl bg-[linear-gradient(135deg,rgba(197,160,89,0.12),white)] border border-[#E8DCC4] px-5 py-4">
                                <p className="font-bold text-[#1B2B3A]">{entry.title}</p>
                                <p className="mt-1 text-sm text-gray-500">{new Date(entry.scheduledFor).toLocaleString()} • {entry.team}</p>
                            </div>
                        ))}
                    </div>
                </Modal>
            </main>
        </div>
    );
};
