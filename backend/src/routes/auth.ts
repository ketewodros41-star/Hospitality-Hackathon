import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Mock login for Phase 1
router.post('/login', (req: Request, res: Response) => {
    const { username, password } = req.body;

    // In a real app, verify credentials against the database
    // For Phase 1, we'll use a mock hotel ID and admin role
    if (username === 'maza@gmail.com' && password === '123456') {
        const user = {
            id: 'admin-id',
            role: 'admin',
            hotelId: 'mock-hotel-id' // Initial tenant ID for testing
        };

        const token = jwt.sign(user, JWT_SECRET, { expiresIn: '1h' });
        return res.json({ token, user });
    }

    return res.status(401).json({ message: 'Invalid credentials' });
});

export default router;
