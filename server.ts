import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import apiRouter from './backend/src/routes/api';
import { errorHandler } from './backend/src/middleware/errorHandler';

const app = express();

app.disable('x-powered-by');

const allowedOrigins = (process.env.CORS_ORIGINS || process.env.APP_URL || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser clients, explicitly configured origins, and this deployment's own origin.
    if (!origin) return callback(null, true);
    const forwardedProto = Array.isArray(process.env.VERCEL_URL)
      ? 'https'
      : 'https';
    const host = process.env.VERCEL_URL || '';
    const deploymentOrigin = host ? `${forwardedProto}://${host}` : '';
    callback(null, allowedOrigins.includes(origin) || origin === deploymentOrigin);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.use((req, _res, next) => {
  if (req.path.startsWith('/api')) {
    console.log(`[NET-LAB API] ${req.method} ${req.path}`);
  }
  next();
});

app.use('/api', apiRouter);
app.use('/api', (_req, res) => {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'API route not found.' } });
});

// Vercel serves files from /public through its CDN. This fallback supports the SPA
// entry route without relying on express.static(), which Vercel does not serve.
app.get('*', (_req, res) => {
  res.sendFile(path.join(process.cwd(), 'public', 'index.html'));
});

app.use(errorHandler);

// Keep the local development workflow intact; Vercel receives the exported app
// and manages the serverless function lifecycle itself.
if (!process.env.VERCEL && process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true, host: '0.0.0.0' },
    appType: 'spa'
  });
  app.use(vite.middlewares);
}

if (!process.env.VERCEL) {
  const port = Number.parseInt(process.env.PORT || '3000', 10);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port between 1 and 65535.');
  }
  app.listen(port, '0.0.0.0', () => {
    console.log(`NET-LAB server listening on port ${port}`);
  });
}

export default app;
