# Kontrak API Autentikasi — Sprint 1 (T31, Peran B)

Base URL lokal: `http://localhost:3001/api/auth`

## POST /register

Registrasi publik. Role hasil registrasi selalu `kasir`; pembuatan akun
`owner`/`admin` adalah tindakan administratif terpisah agar pengguna tidak
dapat menaikkan hak aksesnya sendiri.

Request:

```json
{
  "full_name": "Kasir Pagi",
  "username": "kasir.pagi",
  "email": "kasir.pagi@example.com",
  "password": "password-kuat"
}
```

Respons `201 Created`:

```json
{
  "user": {
    "id": "uuid",
    "username": "kasir.pagi",
    "email": "kasir.pagi@example.com",
    "full_name": "Kasir Pagi",
    "role": "kasir",
    "is_active": true,
    "created_at": "2026-12-16T00:00:00.000Z"
  }
}
```

Galat: `400` validasi, `409` email/username sudah terdaftar.
Password hanya disimpan sebagai hash bcrypt dan tidak pernah dikembalikan.

## POST /login

Request (identifier boleh email atau username):

```json
{ "identifier": "kasir.pagi", "password": "password-kuat" }
```

Respons `200 OK`:

```json
{
  "access_token": "<JWT>",
  "token_type": "Bearer",
  "expires_in": "1h",
  "user": { "id": "uuid", "username": "kasir.pagi", "role": "kasir" }
}
```

Galat: `401` kredensial salah (pesan generik), `403` akun dinonaktifkan.

## GET /me

Header: `Authorization: Bearer <JWT>`. Respons `200`: `{ "user": { ... } }`.
Tanpa token atau token kedaluwarsa: `401`.

## GET /admin

Contoh endpoint terproteksi RBAC. Hanya role `owner` dan `admin` yang
diizinkan; role `kasir` menerima `403 Forbidden`.
