"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createGuest = exports.getGuests = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const getGuests = async (req, res) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId)
            return res.status(400).json({ message: 'Hotel ID missing' });
        const guests = await prisma.guest.findMany({
            where: { hotelId }
        });
        res.json(guests);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getGuests = getGuests;
const createGuest = async (req, res) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId)
            return res.status(400).json({ message: 'Hotel ID missing' });
        const { name, contact, loyaltyTier, preferencesJson } = req.body;
        const guest = await prisma.guest.create({
            data: {
                name,
                contact,
                loyaltyTier,
                preferencesJson,
                hotelId
            }
        });
        res.status(201).json(guest);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.createGuest = createGuest;
