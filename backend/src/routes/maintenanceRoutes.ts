import { Router } from 'express';
import { getMaintenanceItems, createMaintenanceIssue } from '../controllers/maintenanceController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getMaintenanceItems);
router.post('/issues', authenticateToken, createMaintenanceIssue);

export default router;
