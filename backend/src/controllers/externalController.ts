import { Response } from 'express';
import { ExternalRequest } from '../middleware/externalAuth';
import { addApiLog, getAvailableRooms as listAvailableRooms } from '../data/store';

export const getAvailableRooms = async (req: ExternalRequest, res: Response) => {
    try {
        const hotelId = req.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });

        addApiLog(hotelId, '/v1/rooms', 'external_partner', 200);

        const rooms = listAvailableRooms(hotelId).map((room) => ({
            id: room.id,
            type: room.type,
            baseRate: room.baseRate,
            amenities: room.amenities,
        }));

        res.json({
            hotelId,
            timestamp: new Date().toISOString(),
            rooms,
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const externalConciergeQuery = async (req: ExternalRequest, res: Response) => {
    try {
        const hotelId = req.hotelId;
        const { query } = req.body;
        if (hotelId) addApiLog(hotelId, '/v1/concierge', 'external_partner', 200);
        res.json({
            source: 'Tenet external Gateway',
            response: `Expert advice for query "${query}": Guest should visit the Lakeside Spa for relaxation and reserve a sunset table at the Lakeside Restaurant.`,
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
