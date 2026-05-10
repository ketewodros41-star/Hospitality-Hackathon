import React, { useEffect, useMemo, useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { Plus, Search, Filter } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import api from '../services/api';

const emptyForm = { name: '', contact: '', loyaltyTier: 'basic', preferencesJson: '{}' };

export const Guests: React.FC = () => {
    const [guests, setGuests] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [query, setQuery] = useState('');
    const [tierFilter, setTierFilter] = useState<'all' | 'basic' | 'silver' | 'gold' | 'platinum'>('all');
    const [showCreate, setShowCreate] = useState(false);
    const [selectedGuest, setSelectedGuest] = useState<any>(null);
    const [form, setForm] = useState(emptyForm);

    const fetchGuests = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/guests');
            setGuests(res.data);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchGuests().catch(console.error);
    }, []);

    const filteredGuests = useMemo(
        () =>
            guests.filter((guest) => {
                const matchesQuery = [guest.name, guest.contact, guest.loyaltyTier]
                    .join(' ')
                    .toLowerCase()
                    .includes(query.toLowerCase());
                const matchesTier = tierFilter === 'all' || guest.loyaltyTier === tierFilter;
                return matchesQuery && matchesTier;
            }),
        [guests, query, tierFilter]
    );

    const createGuest = async () => {
        await api.post('/guests', form);
        setForm(emptyForm);
        setShowCreate(false);
        await fetchGuests();
    };

    return (
        <div className="flex min-h-screen bg-[#FDFCF9]">
            <Sidebar />
            <main className="flex-1 ml-64 p-10">
                <header className="flex justify-between items-end mb-10">
                    <div>
                        <h1 className="text-3xl font-bold text-[#1B2B3A]">Guest Profiles</h1>
                        <p className="text-gray-500 mt-1">Manage guest history, preferences, and VIP context across the resort</p>
                    </div>
                    <Button className="gap-2" onClick={() => setShowCreate(true)}>
                        <Plus size={20} />
                        Register New Guest
                    </Button>
                </header>

                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                type="text"
                                placeholder="Search by name, email or loyalty tier..."
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-[#C5A059]/20 outline-none transition-all"
                            />
                        </div>
                        <Button variant="outline" className="gap-2 px-4 py-2 text-sm" onClick={() => setTierFilter(tierFilter === 'all' ? 'gold' : 'all')}>
                            <Filter size={18} />
                            {tierFilter === 'all' ? 'Gold+' : 'All Tiers'}
                        </Button>
                    </div>

                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                                <th className="px-6 py-4 font-bold">Guest Name</th>
                                <th className="px-6 py-4 font-bold">Loyalty Tier</th>
                                <th className="px-6 py-4 font-bold">Contact Info</th>
                                <th className="px-6 py-4 font-bold">Joined At</th>
                                <th className="px-6 py-4 font-bold">Status</th>
                                <th className="px-6 py-4 font-bold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {isLoading ? (
                                <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">Loading guests...</td></tr>
                            ) : filteredGuests.length === 0 ? (
                                <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">No guests match the current search.</td></tr>
                            ) : filteredGuests.map((guest) => (
                                <tr key={guest.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4"><div className="font-bold text-[#1B2B3A]">{guest.name}</div></td>
                                    <td className="px-6 py-4">
                                        <span className="px-3 py-1 rounded-full bg-[#C5A059]/10 text-[#C5A059] text-xs font-bold uppercase">{guest.loyaltyTier}</span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{guest.contact}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(guest.createdAt).toLocaleDateString()}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                            <span className="text-sm font-medium text-gray-700">Active</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Button variant="ghost" className="px-2 py-1 text-sm" onClick={() => setSelectedGuest(guest)}>View Profile</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                <Modal
                    isOpen={showCreate}
                    onClose={() => setShowCreate(false)}
                    title="Register New Guest"
                    subtitle="Create a proper guest profile so reservations, billing, and concierge context stay connected."
                    actions={
                        <>
                            <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
                            <Button onClick={createGuest}>Create Guest</Button>
                        </>
                    }
                >
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                        <Input label="Contact" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
                        <Input label="Loyalty Tier" value={form.loyaltyTier} onChange={(e) => setForm({ ...form, loyaltyTier: e.target.value.toLowerCase() })} />
                        <Input label="Preferences JSON" value={form.preferencesJson} onChange={(e) => setForm({ ...form, preferencesJson: e.target.value })} />
                    </div>
                </Modal>

                <Modal
                    isOpen={!!selectedGuest}
                    onClose={() => setSelectedGuest(null)}
                    title={selectedGuest?.name || 'Guest Profile'}
                    subtitle={selectedGuest?.contact}
                    actions={<Button onClick={() => setSelectedGuest(null)}>Close</Button>}
                >
                    {selectedGuest ? (
                        <div className="grid grid-cols-2 gap-5">
                            <div className="rounded-2xl bg-[#1B2B3A] p-5 text-white">
                                <p className="text-xs uppercase tracking-[0.25em] text-white/50">Loyalty</p>
                                <p className="mt-2 text-3xl font-black">{selectedGuest.loyaltyTier}</p>
                            </div>
                            <div className="rounded-2xl bg-[#F7F2E7] p-5">
                                <p className="text-xs uppercase tracking-[0.25em] text-gray-400">Joined</p>
                                <p className="mt-2 text-xl font-bold text-[#1B2B3A]">{new Date(selectedGuest.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div className="col-span-2 rounded-2xl border border-dashed border-[#D7C8A9] bg-white p-5">
                                <p className="text-xs uppercase tracking-[0.25em] text-gray-400">Preferences</p>
                                <pre className="mt-3 whitespace-pre-wrap text-sm text-gray-600">{selectedGuest.preferencesJson || '{}'}</pre>
                            </div>
                        </div>
                    ) : null}
                </Modal>
            </main>
        </div>
    );
};
