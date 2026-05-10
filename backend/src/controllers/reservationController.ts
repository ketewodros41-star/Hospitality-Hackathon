import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { addReservation, getReservationById, getReservations as listReservations } from '../data/store';

export const getReservations = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        res.json(listReservations(hotelId));
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getReservation = async (req: AuthRequest, res: Response) => {
    try {
        const reservation = getReservationById(req.params.id);
        if (!reservation) return res.status(404).json({ message: 'Reservation not found' });
        res.json(reservation);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createReservation = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        const reservation = addReservation(hotelId, req.body);
        res.status(201).json(reservation);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
