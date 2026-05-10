import React, { useEffect, useMemo, useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import {
    CreditCard,
    Receipt,
    ShieldCheck,
    ArrowRight,
    Download,
    Building,
    ExternalLink,
    CheckCircle2,
    Search,
    Wallet,
    Clock3,
    Sparkles,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import api from '../services/api';

const nightsBetween = (checkIn: string, checkOut: string) =>
    Math.max(1, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000));

const formatCurrency = (value: number) =>
    `ETB ${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const Billing: React.FC = () => {
    const [reservations, setReservations] = useState<any[]>([]);
    const [selectedReservationId, setSelectedReservationId] = useState<string>('');
    const [summary, setSummary] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentInfo, setPaymentInfo] = useState<any>(null);
    const [verified, setVerified] = useState(false);
    const [query, setQuery] = useState('');

    const loadReservations = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/reservations');
            setReservations(response.data);
            if (!selectedReservationId && response.data[0]?.id) {
                setSelectedReservationId(response.data[0].id);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const loadSummary = async (reservationId: string) => {
        if (!reservationId) return;
        const response = await api.get('/finance/summary', { params: { reservationId } });
        setSummary(response.data);
        setVerified(false);
        setPaymentInfo(null);
    };

    useEffect(() => {
        loadReservations().catch(console.error);
    }, []);

    useEffect(() => {
        if (selectedReservationId) {
            loadSummary(selectedReservationId).catch(console.error);
        }
    }, [selectedReservationId]);

    const filteredReservations = useMemo(() => {
        const lowerQuery = query.toLowerCase();
        return reservations.filter((reservation) =>
            [reservation.id, reservation.guest?.name, reservation.guest?.contact, reservation.room?.name]
                .join(' ')
                .toLowerCase()
                .includes(lowerQuery)
        );
    }, [reservations, query]);

    const selectedReservation =
        reservations.find((reservation) => reservation.id === selectedReservationId) ||
        filteredReservations[0] ||
        null;

    const openCheckouts = reservations.filter((reservation) =>
        ['confirmed', 'pending'].includes(reservation.status)
    );

    const totalOpenBalance = reservations.reduce((sum, reservation) => {
        const snapshot = reservation.pricingSnapshotJson ? JSON.parse(reservation.pricingSnapshotJson) : {};
        const estimated = reservation.folioItems?.length
            ? reservation.folioItems.reduce((inner: number, item: any) => inner + item.amount, 0)
            : Number(snapshot.nightlyRate || reservation.room?.baseRate || 0) * nightsBetween(reservation.checkIn, reservation.checkOut);
        return sum + estimated;
    }, 0);

    const handleProcess = async () => {
        if (!summary?.reservation?.guest) return;
        setIsProcessing(true);
        try {
            const [first_name, ...rest] = summary.reservation.guest.name.split(' ');
            const last_name = rest.join(' ') || 'Guest';
            const response = await api.post('/finance/chapa/initialize', {
                amount: summary.total,
                email: summary.reservation.guest.contact,
                first_name,
                last_name,
                reservationId: summary.reservation.id,
                guestId: summary.reservation.guest.id,
                tx_ref: `TENET-${summary.reservation.id}-${Date.now()}`,
                return_url: `${window.location.origin}/billing`,
                callback_url: `${window.location.origin}/billing`,
                customization: {
                    title: 'Tenet Resort Checkout',
                    description: `Settlement for ${summary.reservation.id}`,
                },
                description: `Settlement for Stay #${summary.reservation.id}`,
            });
            setPaymentInfo(response.data);
            if (response.data?.data?.checkout_url) {
                window.open(response.data.data.checkout_url, '_blank', 'noopener,noreferrer');
            }
        } finally {
            setIsProcessing(false);
        }
    };

    const verifyPayment = async () => {
        if (!paymentInfo?.data?.tx_ref) return;
        const response = await api.get(`/finance/chapa/verify/${paymentInfo.data.tx_ref}`);
        if (response.data?.status === 'success') {
            setVerified(true);
        }
    };

    const nextCheckout = async () => {
        setPaymentInfo(null);
        setVerified(false);
        await loadReservations();
        if (selectedReservationId) {
            await loadSummary(selectedReservationId);
        }
    };

    return (
        <div className="flex min-h-screen bg-[#FDFCF9]">
            <Sidebar />
            <main className="flex-1 ml-64 p-10">
                <header className="mb-10 flex items-end justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-bold text-[#1B2B3A]">Checkout & Billing</h1>
                        <p className="mt-1 text-gray-500">Live checkouts driven by reservation data, guest records, and Chapa settlement status.</p>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="rounded-2xl bg-white px-5 py-4 shadow-sm border border-gray-100 min-w-[180px]">
                            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gray-400">
                                <Wallet size={14} />
                                Open Balance
                            </div>
                            <p className="mt-3 text-2xl font-black text-[#1B2B3A]">{formatCurrency(totalOpenBalance)}</p>
                        </div>
                        <div className="rounded-2xl bg-white px-5 py-4 shadow-sm border border-gray-100 min-w-[180px]">
                            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gray-400">
                                <Clock3 size={14} />
                                Active Checkouts
                            </div>
                            <p className="mt-3 text-2xl font-black text-[#1B2B3A]">{openCheckouts.length}</p>
                        </div>
                        <div className="rounded-2xl bg-[linear-gradient(135deg,#1B2B3A,#284257)] px-5 py-4 shadow-sm min-w-[180px] text-white">
                            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/45">
                                <Sparkles size={14} />
                                Payment Rail
                            </div>
                            <p className="mt-3 text-2xl font-black text-[#C5A059]">Chapa</p>
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-[360px_minmax(0,1fr)] gap-8">
                    <section className="rounded-[28px] border border-gray-100 bg-white shadow-sm overflow-hidden">
                        <div className="border-b border-gray-100 p-6">
                            <h2 className="text-lg font-bold text-[#1B2B3A]">Booked Guests</h2>
                            <p className="mt-1 text-sm text-gray-500">Select a reservation to inspect the live folio and settle payment.</p>
                            <div className="relative mt-5">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Search guest, stay, or room..."
                                    className="w-full rounded-2xl border border-gray-200 bg-[#FBFAF7] py-3 pl-10 pr-4 outline-none transition focus:border-[#C5A059]"
                                />
                            </div>
                        </div>

                        <div className="max-h-[calc(100vh-260px)] overflow-y-auto p-4 space-y-3">
                            {isLoading ? (
                                <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-400">Loading reservations...</div>
                            ) : filteredReservations.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-400">No reservations match the current search.</div>
                            ) : (
                                filteredReservations.map((reservation) => {
                                    const isSelected = reservation.id === selectedReservationId;
                                    const snapshot = reservation.pricingSnapshotJson ? JSON.parse(reservation.pricingSnapshotJson) : {};
                                    const estimatedTotal = reservation.folioItems?.length
                                        ? reservation.folioItems.reduce((sum: number, item: any) => sum + item.amount, 0)
                                        : Number(snapshot.nightlyRate || reservation.room?.baseRate || 0) * nightsBetween(reservation.checkIn, reservation.checkOut);

                                    return (
                                        <button
                                            key={reservation.id}
                                            type="button"
                                            onClick={() => setSelectedReservationId(reservation.id)}
                                            className={`w-full rounded-[24px] border p-5 text-left transition ${isSelected ? 'border-[#C5A059] bg-[linear-gradient(135deg,rgba(197,160,89,0.12),rgba(255,255,255,0.95))] shadow-sm' : 'border-gray-100 bg-white hover:border-[#E2D6BC]'}`}
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <p className="text-sm font-bold text-[#1B2B3A]">{reservation.guest?.name || 'Unknown Guest'}</p>
                                                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-gray-400">{reservation.id}</p>
                                                </div>
                                                <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-widest ${reservation.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : reservation.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'}`}>
                                                    {reservation.status}
                                                </span>
                                            </div>
                                            <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-gray-500">
                                                <div>
                                                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400">Room</p>
                                                    <p className="mt-1 font-medium text-[#1B2B3A]">{reservation.room?.name}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400">Balance</p>
                                                    <p className="mt-1 font-medium text-[#1B2B3A]">{formatCurrency(estimatedTotal)}</p>
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </section>

                    <section className="space-y-8">
                        {summary && selectedReservation ? (
                            <>
                                <section className="overflow-hidden rounded-[32px] border border-[#E8DCC4] bg-white shadow-[0_18px_80px_rgba(24,33,48,0.08)]">
                                    <div className="border-b border-[#EFE7D6] bg-[linear-gradient(135deg,rgba(197,160,89,0.14),rgba(255,255,255,0.97))] px-8 py-7">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-4">
                                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#C5A059] shadow-sm">
                                                    <Building size={24} />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold uppercase tracking-[0.24em] text-gray-400">Guest Account</p>
                                                    <h2 className="mt-2 text-2xl font-bold text-[#1B2B3A]">{summary.reservation.guest?.name}</h2>
                                                    <p className="mt-1 text-sm text-gray-500">{summary.reservation.guest?.contact}</p>
                                                </div>
                                            </div>
                                            <div className="rounded-2xl bg-[#1B2B3A] px-5 py-4 text-white">
                                                <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Stay</p>
                                                <p className="mt-2 text-lg font-black">{summary.reservation.id}</p>
                                                <p className="mt-1 text-sm text-white/70">{summary.reservation.room?.name} • {nightsBetween(summary.reservation.checkIn, summary.reservation.checkOut)} Nights</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-[minmax(0,1fr)_280px] gap-8 px-8 py-8">
                                        <div className="space-y-5">
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="rounded-2xl border border-gray-100 bg-[#FBFAF7] p-4">
                                                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400">Check In</p>
                                                    <p className="mt-2 text-sm font-bold text-[#1B2B3A]">{new Date(summary.reservation.checkIn).toLocaleDateString()}</p>
                                                </div>
                                                <div className="rounded-2xl border border-gray-100 bg-[#FBFAF7] p-4">
                                                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400">Check Out</p>
                                                    <p className="mt-2 text-sm font-bold text-[#1B2B3A]">{new Date(summary.reservation.checkOut).toLocaleDateString()}</p>
                                                </div>
                                                <div className="rounded-2xl border border-gray-100 bg-[#FBFAF7] p-4">
                                                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400">Status</p>
                                                    <p className="mt-2 text-sm font-bold text-[#1B2B3A] capitalize">{summary.reservation.status}</p>
                                                </div>
                                            </div>

                                            <div className="rounded-[28px] border border-gray-100 bg-white">
                                                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                                                    <div>
                                                        <h3 className="font-bold text-[#1B2B3A]">Folio Breakdown</h3>
                                                        <p className="mt-1 text-sm text-gray-500">Charges pulled from the selected booking.</p>
                                                    </div>
                                                    <div className="rounded-2xl bg-[#FBF8F1] px-4 py-3 text-right">
                                                        <p className="text-[10px] uppercase tracking-[0.24em] text-gray-400">Total to Settle</p>
                                                        <p className="mt-1 text-2xl font-black text-[#C5A059]">{formatCurrency(summary.total)}</p>
                                                    </div>
                                                </div>

                                                <div className="px-6 py-5 space-y-4">
                                                    {summary.folioItems.length > 0 ? (
                                                        summary.folioItems.map((item: any) => (
                                                            <div key={item.id} className="flex items-center justify-between rounded-2xl bg-[#FBFAF7] px-4 py-4">
                                                                <div>
                                                                    <p className="font-medium text-[#1B2B3A]">{item.label}</p>
                                                                    <p className="mt-1 text-xs uppercase tracking-[0.18em] text-gray-400">Folio Line</p>
                                                                </div>
                                                                <p className="text-lg font-black text-[#1B2B3A]">{formatCurrency(item.amount)}</p>
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div className="rounded-2xl border border-dashed border-[#E2D6BC] bg-[#FBFAF7] px-5 py-6 text-sm text-gray-500">
                                                            This stay does not have posted folio items yet. Checkout will use the room-rate estimate until charges are posted.
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <aside className="space-y-4">
                                            <div className="rounded-[28px] bg-[#1B2B3A] p-6 text-white">
                                                <div className="flex items-center gap-3">
                                                    <ShieldCheck className="text-emerald-400" size={20} />
                                                    <div>
                                                        <p className="text-sm font-semibold">Chapa Checkout Ready</p>
                                                        <p className="mt-1 text-xs text-white/60">Live mode uses your backend secret key. Local mode safely returns a mock checkout link.</p>
                                                    </div>
                                                </div>
                                                <Button onClick={handleProcess} isLoading={isProcessing} className="mt-6 w-full gap-2 bg-[#C5A059] hover:bg-[#A68546]">
                                                    <CreditCard size={18} />
                                                    Pay with Chapa
                                                </Button>
                                            </div>

                                            {paymentInfo ? (
                                                <div className="rounded-[28px] border border-[#E8DCC4] bg-[#FBF8F1] p-6 space-y-4">
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <p className="text-[10px] uppercase tracking-[0.24em] text-gray-400">Transaction Ref</p>
                                                            <p className="mt-2 font-bold text-[#1B2B3A]">{paymentInfo.data?.tx_ref}</p>
                                                        </div>
                                                        {paymentInfo.data?.checkout_url ? (
                                                            <a href={paymentInfo.data.checkout_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-bold text-[#C5A059]">
                                                                Open Checkout <ExternalLink size={14} />
                                                            </a>
                                                        ) : null}
                                                    </div>
                                                    <Button variant="outline" onClick={verifyPayment} className="w-full gap-2">
                                                        <CheckCircle2 size={18} />
                                                        Verify Payment
                                                    </Button>
                                                </div>
                                            ) : null}

                                            {verified ? (
                                                <div className="rounded-[28px] border border-emerald-100 bg-emerald-50 p-6 text-center space-y-4">
                                                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
                                                        <ShieldCheck size={32} />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-xl font-bold text-emerald-900">Payment Settled</h3>
                                                        <p className="mt-1 text-sm text-emerald-700/70">Transaction {paymentInfo?.data?.tx_ref} was verified and marked complete.</p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button variant="outline" className="flex-1 gap-2">
                                                            <Download size={18} />
                                                            Receipt
                                                        </Button>
                                                        <Button variant="ghost" className="flex-1 gap-2" onClick={nextCheckout}>
                                                            Next Stay <ArrowRight size={18} />
                                                        </Button>
                                                    </div>
                                                </div>
                                            ) : null}

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="rounded-2xl border border-gray-100 bg-white p-5 text-center">
                                                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
                                                        <Receipt size={20} />
                                                    </div>
                                                    <p className="mt-3 text-[10px] uppercase tracking-[0.24em] text-gray-400">Ledger</p>
                                                    <p className="mt-1 font-bold text-[#1B2B3A]">{verified ? 'Settled' : 'Open'}</p>
                                                </div>
                                                <div className="rounded-2xl border border-gray-100 bg-white p-5 text-center">
                                                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-500">
                                                        <CreditCard size={20} />
                                                    </div>
                                                    <p className="mt-3 text-[10px] uppercase tracking-[0.24em] text-gray-400">Method</p>
                                                    <p className="mt-1 font-bold text-[#1B2B3A]">Chapa</p>
                                                </div>
                                            </div>
                                        </aside>
                                    </div>
                                </section>
                            </>
                        ) : (
                            <div className="rounded-[32px] border border-dashed border-gray-200 bg-white p-16 text-center text-gray-400">
                                Select a booked guest to inspect their stay and payment status.
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
};
