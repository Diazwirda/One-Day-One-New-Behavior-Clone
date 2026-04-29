# One Day One Rule

Sistem website pelaporan pelanggaran internal kantor.

## Stack
- Backend: Laravel 12 (JWT auth custom)
- Frontend: React + Vite
- Database: MySQL/PostgreSQL

## Fitur
- Login/Register role `reporter` dan `admin`
- Dashboard leaderboard + filter harian/mingguan/bulanan/all-time
- Form pelaporan + upload foto bukti max 3
- Riwayat laporan + status `pending`, `verified`, `rejected`
- Profile user + upload foto + statistik personal
- Admin panel:
  - Manajemen user
  - Verifikasi laporan
  - CRUD master rules
  - Export laporan ke Excel (.xlsx) dan PDF-ready (HTML printable)

## Setup
1. Install dependency:
```bash
composer install
npm install
```

2. Inisialisasi env:
```bash
cp .env.example .env
php artisan key:generate
```

3. Atur koneksi DB di `.env`:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=one_day_one_rule
DB_USERNAME=root
DB_PASSWORD=
```

4. Jalankan migrasi dan seed:
```bash
php artisan migrate
php artisan db:seed
php artisan storage:link
```

5. Jalankan aplikasi:
```bash
composer run dev
```

## Default Admin
- Email: `admin@onedayonerule.local`
- Password: `password`

## Catatan Integrasi Slimrich
- Jika `SLIMRICH_AUTH_ENABLED=true`, login user non-admin akan tetap lewat API Slimrich.
- Agar akun `admin` lokal (contoh default admin hasil seed) tetap bisa login, set:
```env
SLIMRICH_ALLOW_LOCAL_ADMIN_LOGIN=true
```
