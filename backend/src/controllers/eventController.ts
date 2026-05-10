import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { addEvent, getEvents as listEvents } from '../data/store';

export const getEvents = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        res.json(listEvents(hotelId));
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createEvent = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        const event = addEvent(hotelId, req.body);
        res.status(201).json(event);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
