import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/environment';
import { errorHandler } from './utils/errors';
import logger from './utils/logger';

// Routes
import authRoutes from './routes/auth.routes';
import generateRoutes from './routes/generate.routes';
import generateDatingRoutes from './routes/generate-dating.routes';
import generateConflictRoutes from './routes/generate-conflict.routes';
import userRoutes from './routes/user.routes';
import webhooksRoutes from './routes/webhooks.routes';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: config.ALLOWED_ORIGINS,
  credentials: true,
}));

// Body parsing - raw for webhooks, JSON for everything else
app.use('/api/v1/webhooks/stripe', express.raw({ type: 'application/json' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/generate', generateRoutes);
app.use('/api/v1/generate', generateDatingRoutes); // Dating-specific endpoint
app.use('/api/v1/generate', generateConflictRoutes); // Conflict-specific endpoint
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/webhooks', webhooksRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
    },
  });
});

// Error handler
app.use(errorHandler);

// Start server
const PORT = config.PORT;

app.listen(PORT, () => {
  logger.info(`Saylo backend running on port ${PORT}`);
  logger.info(`Environment: ${config.NODE_ENV}`);
  logger.info(`Health check: http://localhost:${PORT}/health`);
});

export default app;
