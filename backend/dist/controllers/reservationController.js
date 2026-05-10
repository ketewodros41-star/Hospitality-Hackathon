"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createReservation = exports.getReservations = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const getReservations = async (req, res) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId)
            return res.status(400).json({ message: 'Hotel ID missing' });
        const reservations = await prisma.reservation.findMany({
            where: { hotelId },
            include: {
                guest: true,
                room: true
            }
        });
        res.json(reservations);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getReservations = getReservations;
const createReservation = async (req, res) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId)
            return res.status(400).json({ message: 'Hotel ID missing' });
        const { guestId, roomId, checkIn, checkOut, pricingSnapshotJson } = req.body;
        const reservation = await prisma.reservation.create({
            data: {
                guestId,
                roomId,
                checkIn: new Date(checkIn),
                checkOut: new Date(checkOut),
                pricingSnapshotJson,
                hotelId
            }
        });
        res.status(201).json(reservation);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.createReservation = createReservation;
