import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { authRouter } from './routes/auth';
import { vehiclesRouter } from './routes/vehicles';
import { driversRouter } from './routes/drivers';
import { tripsRouter } from './routes/trips';
import { maintenanceRouter } from './routes/maintenance';
import { fuelRouter } from './routes/fuel';
import { analyticsRouter } from './routes/analytics';

const app = express();
const PORT = process.env.PORT ?? 3001;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Request logger (dev only)
app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/auth', authRouter);
app.use('/vehicles', vehiclesRouter);
app.use('/drivers', driversRouter);
app.use('/trips', tripsRouter);
app.use('/maintenance', maintenanceRouter);
app.use('/fuel', fuelRouter);
app.use('/analytics', analyticsRouter);

// Health check
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
});

// Global error handler
app.use((err: Error, req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const requestId = `req_${Date.now()}`;
    const timestamp = new Date().toISOString();
    console.error(
        `[ERROR] ${timestamp}\n` +
        `RequestId : ${requestId}\n` +
        `Method    : ${req.method}\n` +
        `Path      : ${req.path}\n` +
        `Body      : ${JSON.stringify(req.body)}\n` +
        `Message   : ${err.message}\n` +
        `Stack     : ${err.stack}`,
    );
    res.status(500).json({
        success: false,
        message: err.message || 'Internal server error',
        requestId,
        timestamp,
        ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
    });
});

app.listen(PORT, () => {
    console.log(`\n🚀 TransitOps API running on http://localhost:${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/health\n`);
});
