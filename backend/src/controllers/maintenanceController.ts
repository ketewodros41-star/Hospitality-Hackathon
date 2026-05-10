import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { addMaintenanceIssue, getMaintenanceData } from '../data/store';

export const getMaintenanceItems = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        res.json(getMaintenanceData(hotelId));
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createMaintenanceIssue = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        const issue = addMaintenanceIssue(hotelId, req.body);
        res.status(201).json(issue);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
