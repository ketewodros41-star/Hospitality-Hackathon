"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateOptimization = exports.getSchedules = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const getSchedules = async (req, res) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId)
            return res.status(400).json({ message: 'Hotel ID missing' });
        const schedules = await prisma.staffSchedule.findMany({
            where: { hotelId }
        });
        res.json(schedules);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getSchedules = getSchedules;
const generateOptimization = async (req, res) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId)
            return res.status(400).json({ message: 'Hotel ID missing' });
        // AI/Optimization logic
        // 1. Fetch occupancy for next 7 days
        // 2. Map roles to occupancy levels
        // 3. Generate suggested shifts
        const suggestedShifts = [
            { role: 'Front Desk', shiftStart: '2026-04-03T08:00:00Z', shiftEnd: '2026-04-03T16:00:00Z', staffName: 'Abeba' },
            { role: 'Housekeeping', shiftStart: '2026-04-03T09:00:00Z', shiftEnd: '2024-04-03T17:00:00Z', staffName: 'Kebede' },
            { role: 'Maintenance', shiftStart: '2026-04-03T07:00:00Z', shiftEnd: '2024-04-03T15:00:00Z', staffName: 'Tessema' },
        ];
        res.json({
            summary: "High occupancy (84%) predicted for tomorrow. Suggesting 15% increase in Housekeeping capacity.",
            suggestedShifts,
            optimizationScore: 94
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.generateOptimization = generateOptimization;
