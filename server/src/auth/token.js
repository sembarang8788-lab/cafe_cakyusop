import jwt from 'jsonwebtoken';
import { unauthorizedError } from './errors.js';

export function assertJwtSecret(secret) {
  if (typeof secret !== 'string' || secret.length < 32) {
    throw new Error('JWT_SECRET wajib diatur minimal 32 karakter di lingkungan server.');
  }
  return secret;
}

/** Terbitkan access token JWT berisi identitas dan role pengguna. */
export function signAccessToken(user, secret, expiresIn = '1h') {
  assertJwtSecret(secret);
  return jwt.sign(
    {
      sub: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
    secret,
    { expiresIn, issuer: 'cafe-cak-yusop-server', audience: 'cafe-cak-yusop-client' },
  );
}

/** Verifikasi tanda tangan, issuer, audience, dan masa berlaku JWT. */
export function verifyAccessToken(token, secret) {
  assertJwtSecret(secret);
  try {
    return jwt.verify(token, secret, {
      issuer: 'cafe-cak-yusop-server',
      audience: 'cafe-cak-yusop-client',
    });
  } catch {
    throw unauthorizedError('Token tidak valid atau sudah kedaluwarsa.');
  }
}
