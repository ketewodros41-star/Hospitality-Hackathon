import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { getDashboardOverview } from '../data/store';

export const getDashboard = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        res.json(getDashboardOverview(hotelId));
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
