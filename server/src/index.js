import { createClient } from '@supabase/supabase-js';
import { createApp } from './app.js';
import { assertJwtSecret } from './auth/token.js';
import { createMemoryUserRepository } from './auth/userRepository.memory.js';
import { createSupabaseUserRepository } from './auth/userRepository.supabase.js';

const port = Number(process.env.PORT ?? 3001);
const jwtSecret = assertJwtSecret(process.env.JWT_SECRET);
const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let userRepository;
if (supabaseUrl && serviceRoleKey) {
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  userRepository = createSupabaseUserRepository(supabase);
  console.log('Repository pengguna: Supabase PostgreSQL (public.users).');
} else {
  // Hanya untuk demo lokal/pengujian; akun hilang saat server restart.
  userRepository = createMemoryUserRepository();
  console.warn(
    'SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY belum diatur: memakai repository in-memory (demo lokal).',
  );
}

const app = createApp({ userRepository, jwtSecret });
app.listen(port, () => {
  console.log(`Server autentikasi berjalan di http://localhost:${port}`);
});
