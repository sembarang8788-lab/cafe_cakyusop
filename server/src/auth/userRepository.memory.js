import { randomUUID } from 'node:crypto';

/**
 * Repository in-memory untuk pengujian dan demo lokal.
 * Produksi menggunakan repository Supabase; data di sini hilang saat restart.
 */
export function createMemoryUserRepository(seedUsers = []) {
  const users = seedUsers.map((user) => ({ ...user }));

  const findByEmail = async (email) =>
    users.find((user) => user.email?.toLowerCase() === email.toLowerCase()) ?? null;
  const findByUsername = async (username) =>
    users.find((user) => user.username?.toLowerCase() === username.toLowerCase()) ?? null;

  return {
    findByEmail,
    findByUsername,
    async findByIdentifier(identifier) {
      return (await findByEmail(identifier)) ?? (await findByUsername(identifier));
    },
    async findById(id) {
      return users.find((user) => user.id === id) ?? null;
    },
    async createUser(data) {
      const user = {
        id: randomUUID(),
        created_at: new Date().toISOString(),
        ...data,
      };
      users.push(user);
      return user;
    },
  };
}
