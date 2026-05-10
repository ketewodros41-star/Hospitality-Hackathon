import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { listRooms } from '../controllers/roomController';

const router = Router();

router.get('/', authenticateToken, listRooms);

export default router;
