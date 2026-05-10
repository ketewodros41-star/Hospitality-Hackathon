import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { addGuest, getGuests as listGuests } from '../data/store';

export const getGuests = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        res.json(listGuests(hotelId));
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createGuest = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        const guest = addGuest(hotelId, req.body);
        res.status(201).json(guest);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
