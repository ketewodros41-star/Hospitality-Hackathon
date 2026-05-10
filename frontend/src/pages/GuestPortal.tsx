import React, { useEffect, useState } from 'react';
import { Sparkles, CreditCard, Calendar, MapPin, Send, LogOut, ChevronRight } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import api from '../services/api';

export const GuestPortal: React.FC = () => {
    const navigate = useNavigate();
    const { reservationId } = useParams();
    const [activeTab, setActiveTab] = useState<'stay' | 'concierge'>('stay');
    const [messages, setMessages] = useState<any[]>([
        { role: 'bot', text: 'Welcome to Kuriftu Resort. I can help you with activities, dining, spa, and room requests.' }
    ]);
    const [input, setInput] = useState('');
    const [reservation, setReservation] = useState<any>(null);
    const [housekeepingRequested, setHousekeepingRequested] = useState(false);

    useEffect(() => {
        api.get(`/portal/${reservationId}`).then((response) => setReservation(response.data)).catch(console.error);
    }, [reservationId]);

    const handleSend = () => {
        if (!input.trim()) return;
        const nextMessages = [...messages, { role: 'user', text: input }];
        setMessages(nextMessages);
        setTimeout(() => {
            setMessages([...nextMessages, { role: 'bot', text: 'That sounds great. I have shared the request with the guest experience desk and they will follow up shortly.' }]);
        }, 700);
        setInput('');
    };

    const requestHousekeeping = async () => {
        await api.post(`/portal/${reservationId}/housekeeping`);
        setHousekeepingRequested(true);
    };

    const total = reservation?.total || 22483.08;

    return (
        <div className="min-h-screen bg-[#FDFCF9] flex flex-col max-w-md mx-auto shadow-2xl overflow-hidden font-sans">
            <header className="bg-[#1B2B3A] text-white p-6 pb-20 relative">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-[#C5A059] flex items-center justify-center font-bold">T</div>
                        <span className="font-bold tracking-tight">TENET GUEST</span>
                    </div>
                    <button className="opacity-60" onClick={() => navigate('/login')}><LogOut size={20} /></button>
                </div>
                <div>
                    <p className="text-xs opacity-60 uppercase tracking-widest font-bold">Welcome back,</p>
                    <h2 className="text-2xl font-bold mt-1 text-[#C5A059]">{reservation?.guest?.name || 'Mulugeta Tesfaye'}</h2>
                </div>

                <div className="absolute left-6 right-6 -bottom-10 bg-white rounded-2xl p-5 shadow-xl shadow-[#1B2B3A]/10 text-[#1B2B3A] flex justify-between border border-gray-50">
                    <div className="space-y-1">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Reservation</p>
                        <p className="font-bold text-sm">#{reservationId}</p>
                    </div>
                    <div className="w-[1px] h-8 bg-gray-100" />
                    <div className="space-y-1 text-right">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Room</p>
                        <p className="font-bold text-sm text-[#C5A059]">{reservation?.room?.name || 'Suite 402'}</p>
                    </div>
                </div>
            </header>

            <main className="flex-1 mt-16 px-6 overflow-y-auto space-y-8 pb-10">
                <div className="flex bg-gray-100 p-1 rounded-xl">
                    <button onClick={() => setActiveTab('stay')} className={`flex-1 py-3 rounded-lg text-xs font-bold transition-all ${activeTab === 'stay' ? 'bg-white shadow-sm text-[#C5A059]' : 'text-gray-500'}`}>My Stay</button>
                    <button onClick={() => setActiveTab('concierge')} className={`flex-1 py-3 rounded-lg text-xs font-bold transition-all ${activeTab === 'concierge' ? 'bg-white shadow-sm text-[#C5A059]' : 'text-gray-500'}`}>AI Concierge</button>
                </div>

                {activeTab === 'stay' ? (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                            <h3 className="font-bold flex items-center gap-2 text-sm"><Calendar size={16} className="text-[#C5A059]" />Stay Details</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase">Check-In</p>
                                    <p className="text-sm font-medium">{reservation ? new Date(reservation.checkIn).toLocaleDateString() : 'April 3, 2026'}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-gray-400 font-bold uppercase">Check-Out</p>
                                    <p className="text-sm font-medium">{reservation ? new Date(reservation.checkOut).toLocaleDateString() : 'April 6, 2026'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-gray-500 bg-gray-50 p-3 rounded-xl"><MapPin size={14} />Bishoftu, Ethiopia</div>
                        </div>

                        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                            <h3 className="font-bold flex items-center gap-2 text-sm"><CreditCard size={16} className="text-[#C5A059]" />Balance Summary</h3>
                            <div className="flex justify-between items-end">
                                <div>
                                    <p className="text-2xl font-black text-[#1B2B3A]">ETB {Number(total).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                    <p className="text-[10px] text-rose-500 font-bold uppercase mt-1">Status: Unsettled</p>
                                </div>
                                <button className="rounded-xl bg-[#F7F2E7] p-2" onClick={() => navigate('/billing')}><ChevronRight className="text-gray-400" /></button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="animate-in fade-in duration-500 flex flex-col h-[400px]">
                        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                            {messages.map((msg, i) => (
                                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-[#C5A059] text-white rounded-br-none' : 'bg-white border border-gray-100 text-[#1B2B3A] rounded-bl-none shadow-sm'}`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 flex gap-2">
                            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder="Ask me anything..." className="flex-1 bg-white border border-gray-100 rounded-xl px-4 text-sm focus:outline-none focus:border-[#C5A059]" />
                            <button onClick={handleSend} className="w-12 h-12 bg-[#1B2B3A] text-white rounded-xl flex items-center justify-center hover:bg-[#C5A059] transition-all"><Send size={20} /></button>
                        </div>
                    </div>
                )}
            </main>

            <div className="p-6 pt-0">
                <Button className="w-full h-14 rounded-2xl text-sm gap-2 shadow-xl shadow-[#C5A059]/30" onClick={requestHousekeeping}>
                    <Sparkles size={18} />
                    {housekeepingRequested ? 'Housekeeping Requested' : 'Instant Housekeeping'}
                </Button>
            </div>
        </div>
    );
};
