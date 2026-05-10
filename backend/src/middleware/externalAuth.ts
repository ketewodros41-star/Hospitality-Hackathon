import { Request, Response, NextFunction } from 'express';
import { getHotelByApiKey } from '../data/store';

export interface ExternalRequest extends Request {
    hotelId?: string;
}

export const authenticateExternalKey = async (req: ExternalRequest, res: Response, next: NextFunction) => {
    const apiKey = req.header('X-Tenet-API-Key');

    if (!apiKey) {
        return res.status(401).json({ message: 'API Key missing. Use X-Tenet-API-Key header.' });
    }

    try {
        const hotel = getHotelByApiKey(apiKey);

        if (!hotel) {
            return res.status(403).json({ message: 'Invalid API Key' });
        }

        req.hotelId = hotel.id;
        next();
    } catch (error) {
        res.status(500).json({ message: 'Internal server error during key validation' });
    }
};
