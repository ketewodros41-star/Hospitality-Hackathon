"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.externalConciergeQuery = exports.getAvailableRooms = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const getAvailableRooms = async (req, res) => {
    try {
        const hotelId = req.hotelId;
        const rooms = await prisma.room.findMany({
            where: {
                hotelId,
                status: 'available'
            },
            select: {
                id: true,
                type: true,
                baseRate: true,
                amenitiesJson: true
            }
        });
        res.json({
            hotelId,
            timestamp: new Date().toISOString(),
            rooms: rooms.map(r => ({
                ...r,
                amenities: r.amenitiesJson ? JSON.parse(r.amenitiesJson) : []
            }))
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getAvailableRooms = getAvailableRooms;
const externalConciergeQuery = async (req, res) => {
    try {
        const { query } = req.body;
        // External agents can query the concierge context
        res.json({
            source: 'Tenet external Gateway',
            response: `Expert advice for query "${query}": Guest should visit the Lakeside Spa for relaxation.`
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.externalConciergeQuery = externalConciergeQuery;
