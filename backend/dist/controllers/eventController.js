"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createEvent = exports.getEvents = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const getEvents = async (req, res) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId)
            return res.status(400).json({ message: 'Hotel ID missing' });
        const events = await prisma.event.findMany({
            where: { hotelId }
        });
        res.json(events);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getEvents = getEvents;
const createEvent = async (req, res) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId)
            return res.status(400).json({ message: 'Hotel ID missing' });
        const { title, type, date, startTime, endTime, location, guestCount, status } = req.body;
        const event = await prisma.event.create({
            data: {
                title,
                type,
                date: new Date(date),
                startTime,
                endTime,
                location,
                guestCount,
                status: status || 'planned',
                hotelId
            }
        });
        res.status(201).json(event);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.createEvent = createEvent;
