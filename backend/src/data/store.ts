import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface HotelRecord {
    id: string;
    name: string;
    region?: string;
    status: string;
    apiKey: string;
}

export interface GuestRecord {
    id: string;
    hotelId: string;
    name: string;
    contact: string;
    loyaltyTier: string;
    preferencesJson?: string;
    createdAt: string;
}

export interface RoomRecord {
    id: string;
    hotelId: string;
    name: string;
    type: string;
    floor?: number;
    status: string;
    amenities: string[];
    baseRate: number;
}

export interface FolioItem {
    id: string;
    label: string;
    amount: number;
}

export interface ReservationRecord {
    id: string;
    hotelId: string;
    guestId: string;
    roomId: string;
    checkIn: string;
    checkOut: string;
    status: string;
    pricingSnapshotJson?: string;
    folioItems: FolioItem[];
    createdAt: string;
}

export interface EventRecord {
    id: string;
    hotelId: string;
    type: string;
    title: string;
    guestCount: number;
    date: string;
    startTime: string;
    endTime: string;
    location: string;
    status: string;
    priority?: boolean;
    resourcesJson?: string;
}

export interface TransactionRecord {
    id: string;
    hotelId: string;
    guestId: string;
    reservationId?: string;
    amount: number;
    currency: string;
    status: string;
    source: string;
    description?: string;
    txRef?: string;
    providerReference?: string;
    checkoutUrl?: string;
    createdAt: string;
}

export interface StaffScheduleRecord {
    id: string;
    hotelId: string;
    staffId?: string;
    staffName?: string;
    role: string;
    shiftStart: string;
    shiftEnd: string;
    aiGenerated: boolean;
}

export interface MaintenanceAlertRecord {
    id: string;
    hotelId: string;
    item: string;
    location: string;
    status: string;
    priority: string;
    description: string;
}

export interface InventoryRecord {
    hotelId: string;
    item: string;
    stock: number;
    minThreshold: number;
    unit: string;
}

export interface PlannerRecord {
    id: string;
    hotelId: string;
    title: string;
    scheduledFor: string;
    team: string;
}

export interface ApiLogRecord {
    id: string;
    hotelId: string;
    path: string;
    agent: string;
    status: number;
    time: string;
}

interface DbShape {
    hotels: HotelRecord[];
    guests: GuestRecord[];
    rooms: RoomRecord[];
    reservations: ReservationRecord[];
    events: EventRecord[];
    transactions: TransactionRecord[];
    staffSchedules: StaffScheduleRecord[];
    maintenance: {
        alerts: MaintenanceAlertRecord[];
        inventory: InventoryRecord[];
        planner: PlannerRecord[];
    };
    apiLogs: ApiLogRecord[];
}

const DB_PATH = path.resolve(process.cwd(), 'data', 'mock-db.json');
const nowIso = () => new Date().toISOString();
const createId = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;

const ensureDb = () => {
    if (!fs.existsSync(DB_PATH)) {
        throw new Error(`Mock database not found at ${DB_PATH}`);
    }
};

const readDb = (): DbShape => {
    ensureDb();
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8')) as DbShape;
};

const writeDb = (db: DbShape) => {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
};

const mutateDb = <T>(mutator: (db: DbShape) => T): T => {
    const db = readDb();
    const result = mutator(db);
    writeDb(db);
    return result;
};

export const getHotelByApiKey = (apiKey: string) => readDb().hotels.find((hotel) => hotel.apiKey === apiKey);

export const getRooms = (hotelId: string) =>
    readDb().rooms.filter((room) => room.hotelId === hotelId);

export const getAvailableRooms = (hotelId: string) =>
    getRooms(hotelId).filter((room) => room.status === 'available');

export const getGuests = (hotelId: string) =>
    readDb().guests
        .filter((guest) => guest.hotelId === hotelId)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

export const addGuest = (hotelId: string, payload: Partial<GuestRecord>) =>
    mutateDb((db) => {
        const guest: GuestRecord = {
            id: createId('guest'),
            hotelId,
            name: payload.name || 'Unnamed Guest',
            contact: payload.contact || 'unknown@example.com',
            loyaltyTier: payload.loyaltyTier || 'basic',
            preferencesJson: payload.preferencesJson || '{}',
            createdAt: nowIso(),
        };
        db.guests.push(guest);
        return guest;
    });

export const getReservations = (hotelId: string) => {
    const db = readDb();
    return db.reservations
        .filter((reservation) => reservation.hotelId === hotelId)
        .map((reservation) => ({
            ...reservation,
            guest: db.guests.find((guest) => guest.id === reservation.guestId) || null,
            room: db.rooms.find((room) => room.id === reservation.roomId) || null,
        }))
        .sort((a, b) => (a.checkIn > b.checkIn ? 1 : -1));
};

export const getReservationById = (reservationId: string) => {
    const db = readDb();
    const reservation = db.reservations.find((item) => item.id === reservationId);
    if (!reservation) return null;
    return {
        ...reservation,
        guest: db.guests.find((guest) => guest.id === reservation.guestId) || null,
        room: db.rooms.find((room) => room.id === reservation.roomId) || null,
    };
};

export const addReservation = (hotelId: string, payload: Partial<ReservationRecord>) =>
    mutateDb((db) => {
        const room = db.rooms.find((item) => item.id === payload.roomId && item.hotelId === hotelId);
        if (!room) {
            throw new Error('Selected room not found');
        }

        const reservation: ReservationRecord = {
            id: `RSV-${Math.floor(1000 + Math.random() * 9000)}`,
            hotelId,
            guestId: payload.guestId || '',
            roomId: payload.roomId || '',
            checkIn: payload.checkIn || nowIso(),
            checkOut: payload.checkOut || nowIso(),
            status: payload.status || 'confirmed',
            pricingSnapshotJson: payload.pricingSnapshotJson || '{}',
            folioItems: payload.folioItems || [],
            createdAt: nowIso(),
        };

        room.status = reservation.status === 'confirmed' ? 'occupied' : room.status;
        db.reservations.push(reservation);
        return reservation;
    });

export const getEvents = (hotelId: string) =>
    readDb().events
        .filter((event) => event.hotelId === hotelId)
        .sort((a, b) => (a.date > b.date ? 1 : -1));

export const addEvent = (hotelId: string, payload: Partial<EventRecord>) =>
    mutateDb((db) => {
        const event: EventRecord = {
            id: createId('event'),
            hotelId,
            type: payload.type || 'experience',
            title: payload.title || 'Untitled Event',
            guestCount: Number(payload.guestCount || 0),
            date: payload.date || nowIso(),
            startTime: payload.startTime || '09:00',
            endTime: payload.endTime || '17:00',
            location: payload.location || 'Main Venue',
            status: payload.status || 'planned',
            priority: !!payload.priority,
            resourcesJson: payload.resourcesJson || '{"notes":""}',
        };
        db.events.push(event);
        return event;
    });

export const getMaintenanceData = (hotelId: string) => {
    const db = readDb();
    return {
        alerts: db.maintenance.alerts.filter((alert) => alert.hotelId === hotelId),
        inventory: db.maintenance.inventory.filter((item) => item.hotelId === hotelId),
        planner: db.maintenance.planner.filter((item) => item.hotelId === hotelId),
    };
};

export const addMaintenanceIssue = (
    hotelId: string,
    payload: { item?: string; location?: string; priority?: string; description?: string }
) =>
    mutateDb((db) => {
        const issue: MaintenanceAlertRecord = {
            id: createId('alert'),
            hotelId,
            item: payload.item || 'New maintenance issue',
            location: payload.location || 'Unassigned',
            status: payload.priority === 'high' ? 'critical' : 'scheduled',
            priority: payload.priority || 'medium',
            description: payload.description || 'Issue reported by operations.',
        };
        db.maintenance.alerts.unshift(issue);
        return issue;
    });

export const getStaffSchedules = (hotelId: string) =>
    readDb().staffSchedules
        .filter((schedule) => schedule.hotelId === hotelId)
        .sort((a, b) => (a.shiftStart > b.shiftStart ? 1 : -1));

export const runStaffOptimization = (hotelId: string) =>
    mutateDb((db) => {
        const occupancyLoad = db.reservations.filter(
            (reservation) =>
                reservation.hotelId === hotelId &&
                ['confirmed', 'pending'].includes(reservation.status)
        ).length;

        const suggestedShifts: StaffScheduleRecord[] = [
            {
                id: createId('shift'),
                hotelId,
                staffId: 'staff-opt-1',
                staffName: 'Rahel',
                role: 'Guest Experience',
                shiftStart: '2026-04-03T07:30:00.000Z',
                shiftEnd: '2026-04-03T15:30:00.000Z',
                aiGenerated: true,
            },
            {
                id: createId('shift'),
                hotelId,
                staffId: 'staff-opt-2',
                staffName: 'Tessema',
                role: 'Maintenance',
                shiftStart: '2026-04-03T08:30:00.000Z',
                shiftEnd: '2026-04-03T16:30:00.000Z',
                aiGenerated: true,
            },
            {
                id: createId('shift'),
                hotelId,
                staffId: 'staff-opt-3',
                staffName: 'Lulit',
                role: 'Housekeeping',
                shiftStart: '2026-04-03T09:00:00.000Z',
                shiftEnd: '2026-04-03T17:00:00.000Z',
                aiGenerated: true,
            },
        ];

        db.staffSchedules = [
            ...db.staffSchedules.filter((item) => !(item.hotelId === hotelId && item.aiGenerated)),
            ...suggestedShifts,
        ];

        return {
            summary: `Occupancy pressure is tracking at ${Math.min(96, 68 + occupancyLoad * 6)}%. Added stronger coverage for guest experience and housekeeping.`,
            suggestedShifts,
            optimizationScore: Math.min(99, 88 + occupancyLoad),
        };
    });

export const addApiLog = (hotelId: string, pathName: string, agent: string, status: number) =>
    mutateDb((db) => {
        db.apiLogs.unshift({
            id: createId('log'),
            hotelId,
            path: pathName,
            agent,
            status,
            time: 'just now',
        });
    });

export const getApiLogs = (hotelId: string) =>
    readDb().apiLogs.filter((log) => log.hotelId === hotelId).slice(0, 10);

export const getDeveloperConfig = (hotelId: string) => {
    const db = readDb();
    const hotel = db.hotels.find((item) => item.id === hotelId);
    return {
        apiKey: hotel?.apiKey || '',
        logs: getApiLogs(hotelId),
    };
};

export const regenerateApiKey = (hotelId: string) =>
    mutateDb((db) => {
        const hotel = db.hotels.find((item) => item.id === hotelId);
        if (!hotel) {
            throw new Error('Hotel not found');
        }
        hotel.apiKey = `tenet_live_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
        return { apiKey: hotel.apiKey, logs: db.apiLogs.filter((log) => log.hotelId === hotelId).slice(0, 10) };
    });

export const createTransaction = (
    hotelId: string,
    payload: Partial<TransactionRecord> & { guestId: string; amount: number }
) =>
    mutateDb((db) => {
        const transaction: TransactionRecord = {
            id: createId('txn'),
            hotelId,
            guestId: payload.guestId,
            reservationId: payload.reservationId,
            amount: payload.amount,
            currency: payload.currency || 'ETB',
            status: payload.status || 'pending',
            source: payload.source || 'manual',
            description: payload.description || '',
            txRef: payload.txRef,
            providerReference: payload.providerReference,
            checkoutUrl: payload.checkoutUrl,
            createdAt: nowIso(),
        };
        db.transactions.unshift(transaction);
        return transaction;
    });

export const updateTransactionByTxRef = (
    txRef: string,
    updates: Partial<TransactionRecord>
) =>
    mutateDb((db) => {
        const transaction = db.transactions.find((item) => item.txRef === txRef);
        if (!transaction) {
            return null;
        }
        Object.assign(transaction, updates);
        return transaction;
    });

export const getTransactionByTxRef = (txRef: string) =>
    readDb().transactions.find((item) => item.txRef === txRef) || null;

export const getBillingSummary = (hotelId: string, reservationId?: string) => {
    const reservation = reservationId
        ? getReservationById(reservationId)
        : getReservations(hotelId)[0];

    if (!reservation) {
        return null;
    }

    const total = reservation.folioItems.reduce((sum, item) => sum + item.amount, 0);
    return {
        reservation,
        folioItems: reservation.folioItems,
        total,
        paymentStatus: total > 0 ? 'unsettled' : 'settled',
    };
};

export const getRevenueSummary = (hotelId: string) => {
    const reservations = getReservations(hotelId);
    const transactions = readDb().transactions.filter((transaction) => transaction.hotelId === hotelId);

    const netRevenue = transactions
        .filter((transaction) => transaction.status === 'completed')
        .reduce((sum, transaction) => sum + transaction.amount, 0);

    const occupiedReservations = reservations.filter((reservation) =>
        ['confirmed', 'completed'].includes(reservation.status)
    );

    const adr = occupiedReservations.length
        ? occupiedReservations.reduce((sum, reservation) => {
            const snapshot = reservation.pricingSnapshotJson ? JSON.parse(reservation.pricingSnapshotJson) : {};
            const room = readDb().rooms.find((item) => item.id === reservation.roomId);
            return sum + Number(snapshot.nightlyRate || room?.baseRate || 0);
        }, 0) / occupiedReservations.length
        : 0;

    return {
        netRevenue,
        adr,
        revpar: adr * 0.84,
        yieldEfficiency: 91.4,
        alerts: [
            { type: 'Event Surge', msg: 'Wedding and summit demand are lifting premium inventory pricing by 18%.', status: 'Applied' },
            { type: 'Weekend Peak', msg: 'Lake-view inventory is nearing sell-out for April 12-15.', status: 'Monitoring' },
            { type: 'Package Upsell', msg: 'Spa bundle conversions improved after concierge recommendations.', status: 'Strong' },
        ],
    };
};

export const getDashboardOverview = (hotelId: string) => {
    const guests = getGuests(hotelId);
    const reservations = getReservations(hotelId);
    const transactions = readDb().transactions.filter((transaction) => transaction.hotelId === hotelId);
    const maintenance = getMaintenanceData(hotelId);
    const rooms = getRooms(hotelId);

    const occupied = rooms.filter((room) => room.status === 'occupied').length;

    return {
        kpis: {
            activeGuests: guests.length,
            dailyRevenue: transactions.reduce((sum, item) => sum + item.amount, 0),
            confirmedBookings: reservations.filter((reservation) => reservation.status === 'confirmed').length,
            pendingMaintenance: maintenance.alerts.filter((alert) => alert.status !== 'scheduled').length,
            occupancyRate: rooms.length ? (occupied / rooms.length) * 100 : 0,
        },
        recentActivity: [
            {
                id: createId('activity'),
                title: 'New Guest Check-in',
                description: 'Mulugeta Tesfaye checked into Suite 402',
                time: '12 mins ago',
            },
            {
                id: createId('activity'),
                title: 'Spa package booked',
                description: 'Executive package upsell confirmed for Sara Bekele',
                time: '28 mins ago',
            },
            {
                id: createId('activity'),
                title: 'Wedding planning update',
                description: 'Jetty Lawn logistics approved for Lakeside Wedding Ceremony',
                time: '51 mins ago',
            },
        ],
    };
};
