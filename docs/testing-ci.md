# Pengujian Otomatis & CI Quality Gate (T41, Peran B)

## Menjalankan pengujian lokal

```bash
cd server
npm ci
npm run lint   # pemeriksaan sintaks seluruh berkas JavaScript server
npm test       # 12 skenario TC-B01..TC-B12 (node:test)
```

Pengujian memakai repository in-memory dan server HTTP lokal pada port acak,
sehingga deterministik dan tidak menyentuh basis data Supabase produksi.

## Matriks skenario

| ID | Skenario | Jenis | Hasil diharapkan |
|---|---|---|---|
| TC-B01 | Register valid (role owner diminta klien) | Positif | HTTP 201, role kasir, password/hash tidak bocor |
| TC-B02 | Register email/username duplikat | Negatif | HTTP 409 |
| TC-B03 | Register password 7 karakter | Batas | HTTP 400 |
| TC-B04 | Register email tidak valid | Negatif | HTTP 400 |
| TC-B05 | Login kredensial benar | Positif | HTTP 200, JWT Bearer |
| TC-B06 | Login password salah | Negatif | HTTP 401 |
| TC-B07 | Login akun tidak terdaftar | Negatif | HTTP 401, pesan generik sama dengan TC-B06 |
| TC-B08 | `GET /me` tanpa token | Negatif | HTTP 401 |
| TC-B09 | `GET /me` token valid | Positif | HTTP 200, profil sesuai |
| TC-B10 | `GET /admin` sebagai kasir | Negatif (RBAC) | HTTP 403 |
| TC-B11 | `GET /admin` sebagai admin | Positif (RBAC) | HTTP 200 |
| TC-B12 | Token JWT diubah isinya | Negatif (keamanan) | HTTP 401 |

## GitHub Actions CI

Workflow `.github/workflows/ci.yml` berjalan otomatis pada setiap
Pull Request ke `main` (dan push ke `main`): checkout, Node.js 20 dengan
cache npm, `npm ci`, `npm run lint`, lalu `npm test` di folder `server/`.

## Mengaktifkan mandatory status check (pemilik repositori)

1. Buka **Settings → Branches → Add branch ruleset** (atau Branch protection rule) untuk `main`.
2. Aktifkan **Require status checks to pass before merging**.
3. Pilih check **Server lint & tests (Peran B)**.
4. Simpan. Setelah itu PR yang CI-nya merah terkunci tombol merge-nya,
   dan hanya dapat digabungkan setelah seluruh check hijau.
