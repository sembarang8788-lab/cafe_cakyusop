# Server Autentikasi Cafe Cak Yusop

Modul backend Peran B untuk Sprint 1 (T31): endpoint register/login,
hash password bcrypt, penerbitan JWT, dan middleware RBAC
(`owner`, `admin`, `kasir`).

## Struktur modular

```text
server/
├── src/
│   ├── auth/
│   │   ├── authService.js              # logika register/login/profil
│   │   ├── validation.js               # validasi input dan daftar role
│   │   ├── password.js                 # hash & verifikasi bcrypt
│   │   ├── token.js                    # tanda tangan & verifikasi JWT
│   │   ├── rbac.js                     # middleware requireAuth/requireRole
│   │   ├── errors.js                   # galat domain HTTP
│   │   ├── userRepository.memory.js    # repository demo/pengujian
│   │   └── userRepository.supabase.js  # repository public.users
│   ├── routes/authRoutes.js            # POST /register, POST /login, GET /me
│   ├── app.js                          # perakitan aplikasi Express
│   └── index.js                        # titik masuk server
├── supabase/migrations/                # migrasi email/password_hash/RLS
└── tests/auth.test.js                  # pengujian node --test
```

Kontrak endpoint lengkap ada di [`../docs/auth-api.md`](../docs/auth-api.md).

## Menjalankan secara lokal

```bash
cd server
npm install
cp .env.example .env   # isi JWT_SECRET; Supabase opsional untuk demo lokal
JWT_SECRET='rahasia-lokal-minimal-32-karakter-123' npm start
```

Tanpa `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY`, server memakai
repository in-memory untuk demo lokal dan data hilang saat restart.
Untuk data persisten, jalankan migrasi di
`supabase/migrations/20261216_auth_register_login_rbac.sql` pada Supabase,
lalu isi kedua variabel tersebut di lingkungan server saja.

## Pengujian

```bash
cd server
npm test
```
