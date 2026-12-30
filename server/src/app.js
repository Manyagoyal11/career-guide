import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { isDBConnected } from './config/db.js';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { createApiRoutes } from './routes/index.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', env.TRUST_PROXY);

  app.use(helmet());
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', (_req, res) => {
    const db = isDBConnected();
    res.status(db ? 200 : 503).json({ status: db ? 'ok' : 'database down' });
  });
  app.use('/api', createApiRoutes());

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
