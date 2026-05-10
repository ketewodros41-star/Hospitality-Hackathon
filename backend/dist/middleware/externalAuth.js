"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateExternalKey = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const authenticateExternalKey = async (req, res, next) => {
    const apiKey = req.header('X-Tenet-API-Key');
    if (!apiKey) {
        return res.status(401).json({ message: 'API Key missing. Use X-Tenet-API-Key header.' });
    }
    try {
        // Using 'any' to bypass stale Prisma client types during final verification
        const hotel = await prisma.hotel.findUnique({
            where: { apiKey }
        });
        if (!hotel) {
            return res.status(403).json({ message: 'Invalid API Key' });
        }
        req.hotelId = hotel.id;
        next();
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error during key validation' });
    }
};
exports.authenticateExternalKey = authenticateExternalKey;
