# Changelog Cafe Cak Yusop

Semua perubahan penting proyek dicatat di berkas ini mengikuti
Semantic Versioning (https://semver.org).

## [1.0.0] - 2026-12-28

Rilis perdana aplikasi Cafe Cak Yusop.

### Ditambahkan
- Dashboard sesuai peran: owner mengawasi admin dan menerima laporan kasir/admin,
  admin mengelola inventori dan kasir, kasir khusus Point of Sale.
- Autentikasi server register/login dengan bcrypt, JWT, dan RBAC (T31).
- Pengujian endpoint auth 12 skenario dan CI quality gate GitHub Actions (T41).
- CRUD menu, pencarian ILIKE, filter kategori, paginasi, statistik dasbor,
  dan unggah gambar ke Supabase Storage (T51).
- Pipeline Continuous Deployment ke Vercel lewat GitHub Actions (T61).
- Keamanan: GitHub Secrets, Secret Scanning, Dependabot, dan Sentry (T71).
- Tracking sesi pengunjung Microsoft Clarity.

### Diubah
- POS dihilangkan dari owner dan admin; Analisis & Laporan khusus owner.
- Kategori Bahan Baku dan Alat & Mesin disembunyikan dari POS kasir.
- Vite diperbarui 6.4.1 ke 6.4.6 dan pustaka lain ditambal Dependabot
  hingga peringatan Critical dan High berjumlah nol.
