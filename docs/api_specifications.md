# Spesifikasi RESTful API Cafe Cak Yusop

Dokumen ini adalah daftar endpoint final sisi server (Peran B). Semua endpoint
memakai format JSON. Endpoint terproteksi membutuhkan header
`Authorization: Bearer <JWT>`.

## Autentikasi (T31)

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| POST | `/api/auth/register` | Publik | Registrasi akun baru, role selalu `kasir` |
| POST | `/api/auth/login` | Publik | Login email/username + password, menerima JWT |
| GET | `/api/auth/me` | Login | Profil pengguna dari token |
| GET | `/api/auth/admin` | owner/admin | Contoh endpoint terproteksi RBAC |

Contoh request login:

```json
{ "identifier": "admin@cakyusop.id", "password": "rahasia-anda" }
```

Contoh response login (200):

```json
{ "token": "<JWT>", "user": { "id": 1, "username": "admin", "role": "admin" } }
```

Password di-hash dengan bcrypt (cost 12), JWT berlaku 1 jam. Kegagalan login
memakai pesan generik yang sama untuk password salah dan akun tidak ditemukan.

## CRUD Menu (T51)

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | `/api/menu` | Login | Daftar menu: pencarian ILIKE, filter kategori, paginasi |
| GET | `/api/menu/stats` | Login | Statistik dasbor: total, aktif, rata-rata harga, per kategori |
| GET | `/api/menu/:id` | Login | Detail satu menu |
| POST | `/api/menu` | owner/admin | Tambah menu |
| PUT | `/api/menu/:id` | owner/admin | Ubah menu |
| DELETE | `/api/menu/:id` | owner/admin | Hapus menu |
| POST | `/api/menu/upload` | owner/admin | Unggah gambar multipart field `image` ke Supabase Storage |

Parameter daftar menu: `search` (kata kunci), `category`
(makanan/minuman/snack/paket), `page`, `limit` (maksimal 50 per halaman).

Contoh response daftar menu (200):

```json
{
  "data": [
    { "id": 1, "name": "Kopi Tubruk", "category": "minuman", "price": 8000, "is_active": true }
  ],
  "pagination": { "page": 1, "limit": 10, "total": 1, "total_pages": 1 }
}
```

Unggah gambar hanya menerima JPEG, PNG, dan WebP maksimal 2 MB. Tipe berkas
diperiksa dari isi awal berkas (magic bytes); SVG sengaja ditolak karena bisa
memuat skrip dan berpotensi XSS.
