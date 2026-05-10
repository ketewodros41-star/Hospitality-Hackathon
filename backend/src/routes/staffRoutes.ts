import { Router } from 'express';
import { getSchedules, generateOptimization } from '../controllers/staffController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getSchedules);
router.post('/optimize', authenticateToken, generateOptimization);

export default router;
