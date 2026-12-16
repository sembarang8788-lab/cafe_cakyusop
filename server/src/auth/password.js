import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

/** Hash password dengan bcrypt (salt acak per password). */
export async function hashPassword(password) {
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  return bcrypt.hash(password, salt);
}

/** Bandingkan password masukan dengan hash bcrypt tersimpan. */
export async function verifyPassword(password, passwordHash) {
  if (!passwordHash) return false;
  return bcrypt.compare(password, passwordHash);
}
