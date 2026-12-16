import express from 'express';
import { createAuthService } from './auth/authService.js';
import { createAuthRouter } from './routes/authRoutes.js';

/** Rakit aplikasi Express dari repository yang disuntikkan (mudah diuji). */
export function createApp({ userRepository, jwtSecret, tokenExpiresIn = '1h' }) {
  const app = express();
  const authService = createAuthService({ userRepository, jwtSecret, tokenExpiresIn });

  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'cafe-cak-yusop-server' }));
  app.use('/api/auth', createAuthRouter({ authService, jwtSecret }));

  app.use((_req, res) =>
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Endpoint tidak ditemukan.' } }),
  );

  // Penangan galat terpusat: galat domain memakai statusnya, sisanya 500 generik.
  app.use((error, _req, res, _next) => {
    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status >= 500) console.error(error);
    return res.status(status).json({
      error: {
        code: error.code ?? 'INTERNAL_ERROR',
        message: status >= 500 ? 'Terjadi kesalahan pada server.' : error.message,
      },
    });
  });

  return app;
}
