import express, { Request, Response } from 'express';
console.log('--- SERVER STARTING ---');
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/auth';
import guestRoutes from './routes/guestRoutes';
import reservationRoutes from './routes/reservationRoutes';
import aiRoutes from './routes/aiRoutes';
import staffRoutes from './routes/staffRoutes';
import maintenanceRoutes from './routes/maintenanceRoutes';
import eventRoutes from './routes/eventRoutes';
import financeRoutes from './routes/financeRoutes';
import externalRoutes from './routes/externalRoutes';
import roomRoutes from './routes/roomRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import developerRoutes from './routes/developerRoutes';
import portalRoutes from './routes/portalRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/guests', guestRoutes);
app.use('/rooms', roomRoutes);
app.use('/reservations', reservationRoutes);
app.use('/ai', aiRoutes);
app.use('/staff', staffRoutes);
app.use('/maintenance', maintenanceRoutes);
app.use('/events', eventRoutes);
app.use('/finance', financeRoutes);
app.use('/developer', developerRoutes);
app.use('/portal', portalRoutes);
app.use('/api/external/v1', externalRoutes);

app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

export default app;
