import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { getDeveloperConfig, regenerateApiKey } from '../data/store';

export const getDeveloperSettings = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        res.json(getDeveloperConfig(hotelId));
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const regenerateDeveloperApiKey = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        res.json(regenerateApiKey(hotelId));
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
