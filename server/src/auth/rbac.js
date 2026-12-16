import { forbiddenError, unauthorizedError } from './errors.js';
import { verifyAccessToken } from './token.js';
import { ROLES } from './validation.js';

function sendError(res, error) {
  return res.status(error.status ?? 500).json({
    error: { code: error.code ?? 'INTERNAL_ERROR', message: error.message },
  });
}

/** Middleware: wajib membawa header Authorization: Bearer <JWT>. */
export function requireAuth({ jwtSecret }) {
  return (req, res, next) => {
    try {
      const header = req.headers?.authorization ?? '';
      const [scheme, token] = header.split(' ');
      if (scheme !== 'Bearer' || !token) {
        throw unauthorizedError('Token akses wajib disertakan.');
      }
      const payload = verifyAccessToken(token, jwtSecret);
      req.user = {
        id: payload.sub,
        username: payload.username,
        email: payload.email,
        role: payload.role,
      };
      return next();
    } catch (error) {
      return sendError(res, error);
    }
  };
}

/**
 * Middleware RBAC: hanya role yang disebut yang boleh melanjutkan.
 * Contoh: requireRole('owner', 'admin') menolak kasir dengan HTTP 403.
 */
export function requireRole(...allowedRoles) {
  const unknown = allowedRoles.filter((role) => !ROLES.includes(role));
  if (unknown.length > 0) {
    throw new Error(`Role tidak dikenal: ${unknown.join(', ')}`);
  }
  return (req, res, next) => {
    if (!req.user) return sendError(res, unauthorizedError('Token akses wajib disertakan.'));
    if (!allowedRoles.includes(req.user.role)) return sendError(res, forbiddenError());
    return next();
  };
}
