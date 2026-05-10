import { Router } from 'express';
import { getEvents, createEvent } from '../controllers/eventController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getEvents);
router.post('/', authenticateToken, createEvent);

export default router;
