import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import {
    createTransaction,
    getBillingSummary,
    getRevenueSummary,
    getTransactionByTxRef,
    updateTransactionByTxRef,
} from '../data/store';
import { calculateDynamicRate } from '../services/pricingEngine';

const CHAPA_BASE_URL = process.env.CHAPA_BASE_URL || 'https://api.chapa.co/v1';

export const getQuote = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        const { roomId, date } = req.body;
        if (!hotelId || !roomId || !date) return res.status(400).json({ message: 'Missing parameters' });

        const quote = await calculateDynamicRate(hotelId, roomId, new Date(date));
        res.json({ quote, currency: 'ETB' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getFinanceSummary = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        const summary = getBillingSummary(hotelId, req.query.reservationId as string | undefined);
        if (!summary) return res.status(404).json({ message: 'Reservation summary not found' });
        res.json(summary);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getRevenueAnalytics = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });
        res.json(getRevenueSummary(hotelId));
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const initializeChapaPayment = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        if (!hotelId) return res.status(400).json({ message: 'Hotel ID missing' });

        const {
            amount,
            email,
            first_name,
            last_name,
            tx_ref,
            return_url,
            callback_url,
            customization,
            description,
            reservationId,
            guestId,
        } = req.body;

        if (!amount || !email || !first_name || !last_name) {
            return res.status(400).json({ message: 'Missing Chapa initialization fields' });
        }

        const txRef = tx_ref || `TENET-${Date.now()}`;
        const secretKey = process.env.CHAPA_SECRET_KEY;

        if (!secretKey) {
            const mockTransaction = createTransaction(hotelId, {
                guestId: guestId || 'guest-1',
                reservationId,
                amount: Number(amount),
                currency: 'ETB',
                status: 'pending',
                source: 'chapa',
                description: description || 'Chapa payment initiated in local mock mode',
                txRef,
                providerReference: 'chapa-mock',
                checkoutUrl: `${return_url || 'http://localhost:5174/billing'}?tx_ref=${txRef}&mock_chapa=1`,
            });

            return res.json({
                status: 'success',
                mode: 'mock',
                message: 'Chapa is not configured locally. Mock checkout URL generated.',
                data: {
                    checkout_url: mockTransaction.checkoutUrl,
                    tx_ref: txRef,
                },
            });
        }

        const response = await fetch(`${CHAPA_BASE_URL}/transaction/initialize`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${secretKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                amount: Number(amount).toFixed(2),
                currency: 'ETB',
                email,
                first_name,
                last_name,
                tx_ref: txRef,
                callback_url,
                return_url,
                customization,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json(data);
        }

        createTransaction(hotelId, {
            guestId: guestId || 'guest-1',
            reservationId,
            amount: Number(amount),
            currency: 'ETB',
            status: 'pending',
            source: 'chapa',
            description: description || 'Chapa payment initiated',
            txRef,
            providerReference: data.data?.reference,
            checkoutUrl: data.data?.checkout_url,
        });

        res.json(data);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const verifyChapaPayment = async (req: AuthRequest, res: Response) => {
    try {
        const txRef = req.params.txRef;
        const secretKey = process.env.CHAPA_SECRET_KEY;
        const localTransaction = getTransactionByTxRef(txRef);

        if (!secretKey) {
            if (!localTransaction) {
                return res.status(404).json({ message: 'Transaction not found' });
            }

            const updated = updateTransactionByTxRef(txRef, {
                status: 'completed',
                providerReference: localTransaction.providerReference || 'chapa-mock',
            });

            return res.json({
                status: 'success',
                mode: 'mock',
                data: updated,
            });
        }

        const response = await fetch(`${CHAPA_BASE_URL}/transaction/verify/${txRef}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${secretKey}`,
            },
        });

        const data = await response.json();
        if (!response.ok) {
            return res.status(response.status).json(data);
        }

        updateTransactionByTxRef(txRef, {
            status: data.data?.status === 'success' ? 'completed' : 'pending',
            providerReference: data.data?.reference || localTransaction?.providerReference,
        });

        res.json(data);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const processBilling = async (req: AuthRequest, res: Response) => {
    try {
        const hotelId = req.user?.hotelId;
        const { guestId, amount, description, reservationId } = req.body;
        if (!hotelId || !guestId || !amount) return res.status(400).json({ message: 'Missing parameters' });

        const transaction = createTransaction(hotelId, {
            guestId,
            reservationId,
            amount: Number(amount),
            status: 'completed',
            source: 'manual',
            description: description || 'Manual settlement',
            txRef: `manual-${Date.now()}`,
        });

        res.json({
            message: 'Transaction processed successfully',
            transactionId: transaction.id,
            status: 'settled',
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
