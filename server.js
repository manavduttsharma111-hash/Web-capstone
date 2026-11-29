import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import memberRoutes from './routes/members.js';
import medicineRoutes from './routes/medicines.js';
import doseRoutes from './routes/doses.js';
import reportRoutes from './routes/reports.js';
import adminRoutes from './routes/admin.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'MediMate API' }));
app.use('/api/auth', authRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/doses', doseRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;
connectDB().then(() => app.listen(port, () => console.log(`MediMate API running on ${port}`)))
  .catch(err => { console.error('Startup failed:', err.message); process.exit(1); });
