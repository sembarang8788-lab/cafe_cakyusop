import { Router } from 'express';
import { requireAuth, requireRole } from '../auth/rbac.js';

function handle(handler, successStatus = 200) {
  return async (req, res, next) => {
    try {
      const result = await handler(req);
      return res.status(successStatus).json(result);
    } catch (error) {
      return next(error);
    }
  };
}

/**
 * Kontrak endpoint autentikasi Sprint 1:
 * POST /register  -> 201 { user }
 * POST /login     -> 200 { access_token, token_type, expires_in, user }
 * GET  /me        -> 200 { user }              (Bearer JWT)
 * GET  /admin     -> 200 { message, user }     (Bearer JWT owner/admin)
 */
export function createAuthRouter({ authService, jwtSecret }) {
  const router = Router();
  const authenticated = requireAuth({ jwtSecret });

  router.post('/register', handle((req) => authService.register(req.body), 201));
  router.post('/login', handle((req) => authService.login(req.body)));
  router.get('/me', authenticated, handle((req) => authService.getProfile(req.user.id)));
  router.get(
    '/admin',
    authenticated,
    requireRole('owner', 'admin'),
    handle(async (req) => ({
      message: 'Akses area manajemen diizinkan.',
      user: req.user,
    })),
  );

  return router;
}
