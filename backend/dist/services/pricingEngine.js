"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateDynamicRate = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const calculateDynamicRate = async (hotelId, roomId, date) => {
    const room = await prisma.room.findUnique({ where: { id: roomId } });
    if (!room)
        return 0;
    let multiplier = 1.0;
    // Occupancy Check
    const reservationCount = await prisma.reservation.count({
        where: {
            hotelId,
            checkIn: { lte: date },
            checkOut: { gte: date }
        }
    });
    multiplier += (reservationCount / 20) * 0.1;
    // Event Check
    const dateString = date.toISOString().split('T')[0] + 'T00:00:00.000Z';
    const eventCount = await prisma.event.count({
        where: {
            hotelId,
            date: new Date(dateString)
        }
    });
    if (eventCount > 0)
        multiplier += 0.25;
    return Math.round(room.baseRate * multiplier * 100) / 100;
};
exports.calculateDynamicRate = calculateDynamicRate;
