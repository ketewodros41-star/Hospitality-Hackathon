import React, { useEffect, useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { Calendar, MapPin, Users, Plus, Clock, Star, PartyPopper, Briefcase } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import api from '../services/api';

const eventSeed = { title: '', type: 'wedding', date: '2026-04-18', startTime: '15:00', endTime: '21:00', location: '', guestCount: 80, status: 'planned' };

export const Events: React.FC = () => {
    const [events, setEvents] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [activeEvent, setActiveEvent] = useState<any>(null);
    const [form, setForm] = useState<any>(eventSeed);
    const [favorites, setFavorites] = useState<Record<string, boolean>>({});

    const load = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/events');
            setEvents(res.data);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        load().catch(console.error);
    }, []);

    const getEventIcon = (type: string) => {
        switch (type.toLowerCase()) {
            case 'wedding': return <PartyPopper className="text-rose-500" size={20} />;
            case 'conference': return <Briefcase className="text-blue-500" size={20} />;
            default: return <Star className="text-[#C5A059]" size={20} />;
        }
    };

    const createEvent = async () => {
        await api.post('/events', {
            ...form,
            date: `${form.date}T00:00:00.000Z`,
        });
        setForm(eventSeed);
        setShowCreate(false);
        await load();
    };

    return (
        <div className="flex min-h-screen bg-[#FDFCF9]">
            <Sidebar />
            <main className="flex-1 ml-64 p-10">
                <header className="flex justify-between items-end mb-10">
                    <div>
                        <h1 className="text-3xl font-bold text-[#1B2B3A]">Event Planner</h1>
                        <p className="text-gray-500 mt-1">Coordinate conferences, weddings, and resort programming with logistics context</p>
                    </div>
                    <Button className="gap-2" onClick={() => setShowCreate(true)}>
                        <Plus size={20} />
                        Create New Event
                    </Button>
                </header>

                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {isLoading ? <p className="text-gray-400 p-6">Loading events...</p> : events.map((event) => (
                        <div key={event.id} className="card group hover:border-[#C5A059] transition-all">
                            <div className="flex justify-between items-start mb-6">
                                <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center shrink-0 group-hover:bg-[#C5A059]/10 transition-colors">
                                    {getEventIcon(event.type)}
                                </div>
                                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest">{event.status}</span>
                            </div>

                            <h3 className="text-lg font-bold text-[#1B2B3A] mb-2">{event.title}</h3>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-sm text-gray-500"><Calendar size={16} className="text-[#C5A059]" />{new Date(event.date).toLocaleDateString()}</div>
                                <div className="flex items-center gap-3 text-sm text-gray-500"><Clock size={16} className="text-[#C5A059]" />{event.startTime} - {event.endTime}</div>
                                <div className="flex items-center gap-3 text-sm text-gray-500"><MapPin size={16} className="text-[#C5A059]" />{event.location}</div>
                                <div className="flex items-center gap-3 text-sm text-gray-500"><Users size={16} className="text-[#C5A059]" />~{event.guestCount} Guests Expected</div>
                            </div>

                            <div className="mt-8 pt-6 border-t border-gray-50 flex gap-2">
                                <Button variant="ghost" className="flex-1 text-xs" onClick={() => setActiveEvent(event)}>Manage Logistics</Button>
                                <Button variant="outline" className="px-3 py-2" onClick={() => setFavorites((current) => ({ ...current, [event.id]: !current[event.id] }))}>
                                    <Star size={16} className={favorites[event.id] || event.priority ? 'fill-current' : ''} />
                                </Button>
                            </div>
                        </div>
                    ))}

                    {!isLoading && events.length === 0 && (
                        <div className="card border-dashed border-2 bg-gray-50/30 flex flex-col items-center justify-center p-12 text-center">
                            <Calendar className="text-gray-300 mb-4" size={48} />
                            <h4 className="font-bold text-gray-400">No Events Scheduled</h4>
                            <p className="text-xs text-gray-400 mt-1">Start by adding your first resort activity or private booking.</p>
                            <Button variant="ghost" className="mt-6 text-xs font-bold uppercase tracking-widest" onClick={() => setShowCreate(true)}>Add First Event</Button>
                        </div>
                    )}
                </section>

                <Modal
                    isOpen={showCreate}
                    onClose={() => setShowCreate(false)}
                    title="Create Event"
                    subtitle="Launch a private booking or signature resort experience."
                    actions={
                        <>
                            <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
                            <Button onClick={createEvent}>Create Event</Button>
                        </>
                    }
                >
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                        <Input label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
                        <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                        <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                        <Input label="Start Time" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
                        <Input label="End Time" type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
                        <Input label="Guest Count" type="number" value={form.guestCount} onChange={(e) => setForm({ ...form, guestCount: Number(e.target.value) })} />
                    </div>
                </Modal>

                <Modal
                    isOpen={!!activeEvent}
                    onClose={() => setActiveEvent(null)}
                    title={activeEvent?.title || 'Event Logistics'}
                    subtitle="Coordination snapshot for teams on the ground"
                    actions={<Button onClick={() => setActiveEvent(null)}>Done</Button>}
                >
                    {activeEvent ? (
                        <div className="grid grid-cols-3 gap-4">
                            <div className="rounded-2xl bg-[#1B2B3A] p-5 text-white"><p className="text-xs uppercase tracking-[0.2em] text-white/50">Venue</p><p className="mt-2 text-xl font-black">{activeEvent.location}</p></div>
                            <div className="rounded-2xl bg-[#F7F2E7] p-5"><p className="text-xs uppercase tracking-[0.2em] text-gray-400">Guest Count</p><p className="mt-2 text-xl font-black text-[#1B2B3A]">{activeEvent.guestCount}</p></div>
                            <div className="rounded-2xl bg-white border border-[#E8DCC4] p-5"><p className="text-xs uppercase tracking-[0.2em] text-gray-400">Status</p><p className="mt-2 text-xl font-black text-[#1B2B3A]">{activeEvent.status}</p></div>
                            <div className="col-span-3 rounded-2xl border border-dashed border-[#D7C8A9] bg-white p-5 text-sm text-gray-600">
                                Florist, F&B, transport desk, and AV coordination should be confirmed 24 hours before guest arrival. Use this as the handoff brief for operations.
                            </div>
                        </div>
                    ) : null}
                </Modal>
            </main>
        </div>
    );
};
