"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processBilling = exports.getQuote = void 0;
const client_1 = require("@prisma/client");
const pricingEngine_1 = require("../services/pricingEngine");
const prisma = new client_1.PrismaClient();
const getQuote = async (req, res) => {
    try {
        const hotelId = req.user?.hotelId;
        const { roomId, date } = req.body;
        if (!hotelId || !roomId || !date)
            return res.status(400).json({ message: 'Missing parameters' });
        const quote = await (0, pricingEngine_1.calculateDynamicRate)(hotelId, roomId, new Date(date));
        res.json({ quote, currency: 'ETB' });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getQuote = getQuote;
const processBilling = async (req, res) => {
    try {
        const hotelId = req.user?.hotelId;
        const { guestId, amount, description } = req.body;
        // Simulated Bank Bridge
        // In production, this would call an Ethiopian bank API (CBE, Dashen, etc.)
        console.log(`[BANK BRIDGE] Processing transaction for ${amount} ETB...`);
        const transaction = await prisma.transaction.create({
            data: {
                guestId,
                hotelId: hotelId,
                amount,
                status: 'completed', // Assuming instant success for simulation
                source: 'bank_bridge_sim'
            }
        });
        res.json({
            message: 'Transaction processed successfully via Bank Bridge',
            transactionId: transaction.id,
            status: 'settled'
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.processBilling = processBilling;
