import { conflictError, forbiddenError, unauthorizedError } from './errors.js';
import { hashPassword, verifyPassword } from './password.js';
import { signAccessToken } from './token.js';
import { validateLoginInput, validateRegisterInput } from './validation.js';

// Hash bcrypt dummy: login akun yang tidak ditemukan tetap menjalankan
// perbandingan bcrypt agar waktu respons tidak membocorkan keberadaan akun.
const DUMMY_PASSWORD_HASH =
  '$2b$12$3UWpgS97ww763zA3kGYhhO15n85L5nCOYvfWp.IyYjx6M1k.yT3/S';

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    full_name: user.full_name,
    role: user.role,
    is_active: user.is_active !== false,
    created_at: user.created_at ?? null,
  };
}

/**
 * Layanan autentikasi yang tidak bergantung pada framework HTTP maupun
 * basis data tertentu. userRepository wajib menyediakan:
 * findByEmail, findByUsername, findByIdentifier, findById, createUser.
 */
export function createAuthService({ userRepository, jwtSecret, tokenExpiresIn = '1h' }) {
  if (!userRepository) throw new Error('userRepository wajib disediakan.');

  async function register(input) {
    const data = validateRegisterInput(input);

    const [emailOwner, usernameOwner] = await Promise.all([
      userRepository.findByEmail(data.email),
      userRepository.findByUsername(data.username),
    ]);
    if (emailOwner || usernameOwner) {
      throw conflictError('Email atau username sudah terdaftar.');
    }

    const user = await userRepository.createUser({
      full_name: data.full_name,
      username: data.username,
      email: data.email,
      password_hash: await hashPassword(data.password),
      role: data.role,
      is_active: true,
    });

    return { user: sanitizeUser(user) };
  }

  async function login(input) {
    const { identifier, password } = validateLoginInput(input);
    const user = await userRepository.findByIdentifier(identifier);

    const passwordMatches = await verifyPassword(
      password,
      user?.password_hash ?? DUMMY_PASSWORD_HASH,
    );
    if (!user || !passwordMatches) throw unauthorizedError();
    if (user.is_active === false) {
      throw forbiddenError('Akun Anda dinonaktifkan. Hubungi owner atau admin.');
    }

    return {
      access_token: signAccessToken(user, jwtSecret, tokenExpiresIn),
      token_type: 'Bearer',
      expires_in: tokenExpiresIn,
      user: sanitizeUser(user),
    };
  }

  async function getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw unauthorizedError('Sesi tidak ditemukan.');
    if (user.is_active === false) {
      throw forbiddenError('Akun Anda dinonaktifkan. Hubungi owner atau admin.');
    }
    return { user: sanitizeUser(user) };
  }

  return { register, login, getProfile };
}
