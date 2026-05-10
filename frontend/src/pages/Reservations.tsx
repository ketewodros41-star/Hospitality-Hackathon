import React, { useEffect, useMemo, useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { Plus, Bed } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import api from '../services/api';

type ReservationFilter = 'upcoming' | 'past' | 'cancelled';

const nightsBetween = (start: string, end: string) =>
    Math.max(1, Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / 86400000));

export const Reservations: React.FC = () => {
    const [reservations, setReservations] = useState<any[]>([]);
    const [guests, setGuests] = useState<any[]>([]);
    const [rooms, setRooms] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<ReservationFilter>('upcoming');
    const [showCreate, setShowCreate] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState<any>(null);
    const [form, setForm] = useState({
        guestId: '',
        roomId: '',
        checkIn: '2026-04-09',
        checkOut: '2026-04-11',
        status: 'confirmed',
    });

    const load = async () => {
        setIsLoading(true);
        try {
            const [reservationRes, guestRes, roomRes] = await Promise.all([
                api.get('/reservations'),
                api.get('/guests'),
                api.get('/rooms'),
            ]);
            setReservations(reservationRes.data);
            setGuests(guestRes.data);
            setRooms(roomRes.data);
            setForm((current) => ({
                ...current,
                guestId: current.guestId || guestRes.data[0]?.id || '',
                roomId: current.roomId || roomRes.data.find((room: any) => room.status === 'available')?.id || '',
            }));
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        load().catch(console.error);
    }, []);

    const visibleReservations = useMemo(() => {
        const today = new Date('2026-04-02T12:00:00');
        return reservations.filter((reservation) => {
            const checkOut = new Date(reservation.checkOut);
            if (filter === 'cancelled') return reservation.status === 'cancelled';
            if (filter === 'past') return checkOut < today || reservation.status === 'completed';
            return checkOut >= today && reservation.status !== 'cancelled' && reservation.status !== 'completed';
        });
    }, [reservations, filter]);

    const createReservation = async () => {
        const room = rooms.find((item) => item.id === form.roomId);
        await api.post('/reservations', {
            ...form,
            checkIn: `${form.checkIn}T14:00:00.000Z`,
            checkOut: `${form.checkOut}T11:00:00.000Z`,
            pricingSnapshotJson: JSON.stringify({
                nightlyRate: room?.baseRate || 0,
                nights: nightsBetween(form.checkIn, form.checkOut),
            }),
            folioItems: [],
        });
        setShowCreate(false);
        await load();
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'confirmed': return 'bg-emerald-100 text-emerald-700';
            case 'pending': return 'bg-amber-100 text-amber-700';
            case 'cancelled': return 'bg-rose-100 text-rose-700';
            case 'completed': return 'bg-slate-100 text-slate-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="flex min-h-screen bg-[#FDFCF9]">
            <Sidebar />
            <main className="flex-1 ml-64 p-10">
                <header className="flex justify-between items-end mb-10">
                    <div>
                        <h1 className="text-3xl font-bold text-[#1B2B3A]">Reservations</h1>
                        <p className="text-gray-500 mt-1">Create, review, and inspect room stays across the resort</p>
                    </div>
                    <Button className="gap-2" onClick={() => setShowCreate(true)}>
                        <Plus size={20} />
                        New Booking
                    </Button>
                </header>

                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex gap-4">
                        <div className="flex gap-2 p-1 bg-gray-50 rounded-xl">
                            <button onClick={() => setFilter('upcoming')} className={`px-4 py-2 rounded-lg text-sm ${filter === 'upcoming' ? 'bg-white shadow-sm font-bold text-[#C5A059]' : 'text-gray-500'}`}>Upcoming</button>
                            <button onClick={() => setFilter('past')} className={`px-4 py-2 rounded-lg text-sm ${filter === 'past' ? 'bg-white shadow-sm font-bold text-[#C5A059]' : 'text-gray-500'}`}>Past</button>
                            <button onClick={() => setFilter('cancelled')} className={`px-4 py-2 rounded-lg text-sm ${filter === 'cancelled' ? 'bg-white shadow-sm font-bold text-[#C5A059]' : 'text-gray-500'}`}>Cancelled</button>
                        </div>
                    </div>

                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                                <th className="px-6 py-4 font-bold">Guest</th>
                                <th className="px-6 py-4 font-bold">Room</th>
                                <th className="px-6 py-4 font-bold">Stay Dates</th>
                                <th className="px-6 py-4 font-bold">Total Amount</th>
                                <th className="px-6 py-4 font-bold">Status</th>
                                <th className="px-6 py-4 font-bold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {isLoading ? (
                                <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">Loading reservations...</td></tr>
                            ) : visibleReservations.length === 0 ? (
                                <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">No reservations match the current filter.</td></tr>
                            ) : visibleReservations.map((res) => {
                                const nights = nightsBetween(res.checkIn, res.checkOut);
                                return (
                                    <tr key={res.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-[#1B2B3A]">{res.guest?.name}</div>
                                            <div className="text-xs text-gray-500">{res.guest?.contact}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <Bed size={16} className="text-gray-400" />
                                                <span className="text-sm font-medium">{res.room?.type} (Floor {res.room?.floor})</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-[#1B2B3A]">{new Date(res.checkIn).toLocaleDateString()} - {new Date(res.checkOut).toLocaleDateString()}</div>
                                            <div className="text-xs text-gray-500">{nights} Nights</div>
                                        </td>
                                        <td className="px-6 py-4"><div className="font-bold text-[#1B2B3A]">ETB {(Number(res.room?.baseRate || 0) * nights).toLocaleString()}</div></td>
                                        <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(res.status)}`}>{res.status}</span></td>
                                        <td className="px-6 py-4"><Button variant="ghost" className="px-2 py-1 text-sm" onClick={() => setSelectedReservation(res)}>Details</Button></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </section>

                <Modal
                    isOpen={showCreate}
                    onClose={() => setShowCreate(false)}
                    title="Create Reservation"
                    subtitle="Lock a room, assign a guest, and push the booking into operations."
                    actions={
                        <>
                            <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
                            <Button onClick={createReservation}>Create Booking</Button>
                        </>
                    }
                >
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 ml-1">Guest</label>
                            <select className="input-field" value={form.guestId} onChange={(e) => setForm({ ...form, guestId: e.target.value })}>
                                {guests.map((guest) => <option key={guest.id} value={guest.id}>{guest.name}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 ml-1">Room</label>
                            <select className="input-field" value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })}>
                                {rooms.filter((room) => room.status === 'available').map((room) => <option key={room.id} value={room.id}>{room.name} • ETB {room.baseRate.toLocaleString()}</option>)}
                            </select>
                        </div>
                        <Input label="Check In" type="date" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} />
                        <Input label="Check Out" type="date" value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} />
                    </div>
                </Modal>

                <Modal
                    isOpen={!!selectedReservation}
                    onClose={() => setSelectedReservation(null)}
                    title={selectedReservation?.id || 'Reservation Details'}
                    subtitle={selectedReservation?.guest?.name}
                    actions={<Button onClick={() => setSelectedReservation(null)}>Close</Button>}
                >
                    {selectedReservation ? (
                        <div className="grid grid-cols-3 gap-4">
                            <div className="rounded-2xl bg-[#1B2B3A] p-5 text-white">
                                <p className="text-xs uppercase tracking-[0.2em] text-white/50">Room</p>
                                <p className="mt-2 text-2xl font-black">{selectedReservation.room?.name}</p>
                            </div>
                            <div className="rounded-2xl bg-white border border-[#E8DCC4] p-5">
                                <p className="text-xs uppercase tracking-[0.2em] text-gray-400">Check In</p>
                                <p className="mt-2 font-bold text-[#1B2B3A]">{new Date(selectedReservation.checkIn).toLocaleString()}</p>
                            </div>
                            <div className="rounded-2xl bg-white border border-[#E8DCC4] p-5">
                                <p className="text-xs uppercase tracking-[0.2em] text-gray-400">Check Out</p>
                                <p className="mt-2 font-bold text-[#1B2B3A]">{new Date(selectedReservation.checkOut).toLocaleString()}</p>
                            </div>
                        </div>
                    ) : null}
                </Modal>
            </main>
        </div>
    );
};
