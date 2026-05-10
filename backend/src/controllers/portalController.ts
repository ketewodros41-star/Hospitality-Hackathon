import { Request, Response } from 'express';
import { addMaintenanceIssue, getReservationById } from '../data/store';

export const getGuestPortalReservation = async (req: Request, res: Response) => {
    try {
        const reservation = getReservationById(req.params.reservationId);
        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found' });
        }

        res.json({
            ...reservation,
            total: reservation.folioItems.reduce((sum, item) => sum + item.amount, 0),
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const requestPortalHousekeeping = async (req: Request, res: Response) => {
    try {
        const reservation = getReservationById(req.params.reservationId);
        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found' });
        }

        const issue = addMaintenanceIssue(reservation.hotelId, {
            item: 'Housekeeping refresh',
            location: reservation.room?.name || 'Guest room',
            priority: 'medium',
            description: `Guest portal request for ${reservation.guest?.name || 'current guest'}`,
        });

        res.status(201).json({
            message: 'Housekeeping request created',
            issue,
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
