import { Router } from 'express';
import { getGuests, createGuest } from '../controllers/guestController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getGuests);
router.post('/', authenticateToken, createGuest);

export default router;
