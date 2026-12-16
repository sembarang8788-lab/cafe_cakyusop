-- ============================================================================
-- Cafe Cak Yusop - Sprint 1 (T31, Peran B)
-- Migrasi autentikasi server: email, hash bcrypt, dan RBAC pada public.users
-- Jalankan di Supabase SQL Editor setelah skema baseline Tugas 2.
-- ============================================================================

-- Akun server tidak lagi wajib menjadi baris auth.users Supabase Auth,
-- karena register/login Sprint 1 diterbitkan oleh server aplikasi (JWT).
ALTER TABLE public.users
  ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_id_fkey;

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS email VARCHAR(254),
  ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- Role yang diakui aplikasi POS.
ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE public.users
  ADD CONSTRAINT users_role_check
  CHECK (role IN ('owner', 'admin', 'kasir'));

-- Identitas login unik tanpa membedakan huruf besar/kecil.
CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique_idx
  ON public.users (LOWER(email))
  WHERE email IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS users_username_unique_idx
  ON public.users (LOWER(username));

COMMENT ON COLUMN public.users.password_hash IS
  'Hash bcrypt password; tidak pernah dikembalikan oleh API.';
COMMENT ON COLUMN public.users.role IS
  'Role RBAC: owner, admin, atau kasir. Registrasi publik selalu kasir.';

-- ----------------------------------------------------------------------------
-- Row-Level Security
-- Akses langsung dari browser (anon/authenticated) ditolak. Server aplikasi
-- memakai service-role key yang melewati RLS, lalu menegakkan RBAC melalui
-- middleware JWT sebelum membaca/menulis data pengguna.
-- ----------------------------------------------------------------------------
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users are viewable by everyone" ON public.users;
DROP POLICY IF EXISTS "Users are editable by everyone" ON public.users;

REVOKE ALL ON TABLE public.users FROM anon;
REVOKE ALL ON TABLE public.users FROM authenticated;
