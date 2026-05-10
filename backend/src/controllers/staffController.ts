import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { getStaffSchedules, runStaffOptimization } from '../data/store';

export const getSchedules = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        res.json(getStaffSchedules(hotelId));
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const generateOptimization = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        res.json(runStaffOptimization(hotelId));
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
