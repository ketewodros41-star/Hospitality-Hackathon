import { Router } from 'express';
import { getReservations, createReservation, getReservation } from '../controllers/reservationController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getReservations);
router.get('/:id', authenticateToken, getReservation);
router.post('/', authenticateToken, createReservation);

export default router;
