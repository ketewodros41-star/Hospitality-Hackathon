import { Router } from 'express';
import {
    getQuote,
    processBilling,
    getFinanceSummary,
    initializeChapaPayment,
    verifyChapaPayment,
    getRevenueAnalytics,
} from '../controllers/financeController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/summary', authenticateToken, getFinanceSummary);
router.get('/revenue', authenticateToken, getRevenueAnalytics);
router.post('/quote', authenticateToken, getQuote);
router.post('/bill', authenticateToken, processBilling);
router.post('/chapa/initialize', authenticateToken, initializeChapaPayment);
router.get('/chapa/verify/:txRef', authenticateToken, verifyChapaPayment);

export default router;
