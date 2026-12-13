import express from 'express';
import cors from 'cors';
import { apiRouter } from './routes/api.js';

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '2mb' }));

  app.use('/api', apiRouter);

  app.use((err, _req, res, _next) => {
    const status = err.name === 'ZodError' ? 400 : 500;
    res.status(status).json({
      error: err.message || 'Internal server error',
      ...(err.name === 'ZodError' ? { details: err.errors } : {}),
    });
  });

  return app;
}

