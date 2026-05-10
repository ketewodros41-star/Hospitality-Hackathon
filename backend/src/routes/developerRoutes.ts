import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { getDeveloperSettings, regenerateDeveloperApiKey } from '../controllers/developerController';

const router = Router();

router.get('/', authenticateToken, getDeveloperSettings);
router.post('/regenerate-key', authenticateToken, regenerateDeveloperApiKey);

export default router;
