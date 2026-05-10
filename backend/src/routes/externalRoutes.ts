import { Router } from 'express';
import { getAvailableRooms, externalConciergeQuery } from '../controllers/externalController';
import { authenticateExternalKey } from '../middleware/externalAuth';

const router = Router();

// Public / External API Gateway
router.get('/rooms', authenticateExternalKey, getAvailableRooms);
router.post('/concierge', authenticateExternalKey, externalConciergeQuery);

export default router;
