import { Router } from 'express';
import { getConciergeRecommendation } from '../controllers/aiController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/concierge', authenticateToken, getConciergeRecommendation);

export default router;
