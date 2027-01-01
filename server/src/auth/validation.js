import { validationError } from './errors.js';

export const ROLES = Object.freeze(['owner', 'admin', 'kasir']);
export const PUBLIC_REGISTER_ROLE = 'kasir';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-z0-9._-]{3,50}$/;

function requireObject(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw validationError('Body permintaan harus berupa objek JSON.');
  }
  return input;
}

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8) {
    throw validationError('Password minimal 8 karakter.');
  }
  // bcrypt hanya memproses 72 byte pertama; tolak agar tidak terpotong diam-diam.
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw validationError('Password maksimal 72 byte.');
  }
  return password;
}

/**
 * Registrasi publik selalu menghasilkan role kasir.
 * Pembuatan akun owner/admin adalah tindakan administratif terpisah,
 * sehingga klien tidak dapat menaikkan hak aksesnya sendiri.
 */
export function validateRegisterInput(input) {
  const body = requireObject(input);
  const fullName = cleanString(body.full_name ?? body.fullName);
  const username = cleanString(body.username).toLowerCase();
  const email = cleanString(body.email).toLowerCase();

  if (fullName.length < 3 || fullName.length > 120) {
    throw validationError('Nama lengkap wajib diisi (3-120 karakter).');
  }
  if (!USERNAME_PATTERN.test(username)) {
    throw validationError(
      'Username wajib 3-50 karakter: huruf kecil, angka, titik, garis bawah, atau tanda hubung.',
    );
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    throw validationError('Format email tidak valid.');
  }

  return {
    full_name: fullName,
    username,
    email,
    password: validatePassword(body.password),
    role: PUBLIC_REGISTER_ROLE,
  };
}

export function validateLoginInput(input) {
  const body = requireObject(input);
  const identifier = cleanString(body.identifier ?? body.email ?? body.username).toLowerCase();

  if (!identifier) {
    throw validationError('Email atau username wajib diisi.');
  }
  if (typeof body.password !== 'string' || body.password.length === 0) {
    throw validationError('Password wajib diisi.');
  }

  return { identifier, password: body.password };
}
