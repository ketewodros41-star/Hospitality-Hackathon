"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMaintenanceItems = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const getMaintenanceItems = async (req, res) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId)
            return res.status(400).json({ message: 'Hotel ID missing' });
        // For Phase 2, return mock maintenance alerts and inventory status
        const alerts = [
            { id: '1', item: 'HVAC Filter', location: 'Wing A', status: 'critical', priority: 'high', description: 'Immediate replacement required.' },
            { id: '2', item: 'Pool Chlorine', location: 'Leisure Area', status: 'low_stock', priority: 'medium', description: 'Stock below 15%.' },
            { id: '3', item: 'Elevator 2', location: 'Main Lobby', status: 'scheduled', priority: 'low', description: 'Routine inspection in 48h.' },
        ];
        const inventory = [
            { item: 'Luxury Linens', stock: 450, minThreshold: 100, unit: 'pcs' },
            { item: 'Organic Soap', stock: 1200, minThreshold: 500, unit: 'units' },
            { item: 'Arabica Coffee Beans', stock: 12, minThreshold: 20, unit: 'kg' },
        ];
        res.json({ alerts, inventory });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getMaintenanceItems = getMaintenanceItems;
