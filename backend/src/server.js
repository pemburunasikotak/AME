import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { checkConnection } from './config/db.js';
import swaggerSpec from './config/swagger.js';
import { initDatabase } from './config/initDatabase.js';
import authRoutes from './routes/authRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import catalogRoutes from './routes/catalogRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import engineRoutes from './routes/engineRoutes.js';
import calculateRoutes from './routes/calculateRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const ALLOWED_ORIGINS = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || ALLOWED_ORIGINS.includes('*') || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true
  })
);
app.use(express.json({ limit: '5mb' }));

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    await checkConnection();
    res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'degraded', database: 'disconnected', error: err.message });
  }
});

// Swagger UI & OpenAPI JSON
app.get('/api/docs.json', (_req, res) => {
  res.json(swaggerSpec);
});
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'ARUS Marine Engineering API Docs'
}));

// API v1 Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/history', historyRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/catalog', catalogRoutes);
app.use('/api/v1/contact', contactRoutes);
app.use('/api/v1/engines', engineRoutes);
app.use('/api/v1/calculate', calculateRoutes);
app.use('/api/v1/payments', paymentRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[ARUS API Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

app.listen(PORT, '0.0.0.0', async () => {
  console.log(`ARUS Marine Backend API running on port ${PORT}`);
  try {
    await initDatabase();
  } catch (err) {
    console.error('Initial DB sync warning:', err.message);
  }
});
