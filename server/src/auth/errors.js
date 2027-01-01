/**
 * Galat domain autentikasi yang aman ditampilkan ke klien.
 * Pesan tidak boleh membocorkan keberadaan akun atau detail internal.
 */
export class AuthError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
    this.code = code;
  }
}

export const validationError = (message) =>
  new AuthError(400, 'VALIDATION_ERROR', message);

export const conflictError = (message) =>
  new AuthError(409, 'CONFLICT', message);

export const unauthorizedError = (message = 'Email/username atau password salah.') =>
  new AuthError(401, 'UNAUTHORIZED', message);

export const forbiddenError = (message = 'Anda tidak memiliki hak akses untuk tindakan ini.') =>
  new AuthError(403, 'FORBIDDEN', message);
