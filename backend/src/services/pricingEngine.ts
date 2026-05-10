import { getEvents, getRooms, getReservations } from '../data/store';

export const calculateDynamicRate = async (hotelId: string, roomId: string, date: Date) => {
    const room = getRooms(hotelId).find((item) => item.id === roomId);
    if (!room) return 0;

    let multiplier = 1.0;

    const reservationCount = getReservations(hotelId).filter((reservation) => {
        const checkIn = new Date(reservation.checkIn);
        const checkOut = new Date(reservation.checkOut);
        return checkIn <= date && checkOut >= date && reservation.status !== 'cancelled';
    }).length;

    multiplier += (reservationCount / 20) * 0.1;

    const dateString = date.toISOString().split('T')[0];
    const eventCount = getEvents(hotelId).filter((event) => event.date.startsWith(dateString)).length;
    if (eventCount > 0) multiplier += 0.25;

    return Math.round(room.baseRate * multiplier * 100) / 100;
};
