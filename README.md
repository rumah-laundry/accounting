# Rumah Laundry Accounting

Aplikasi pencatatan keuangan sederhana untuk Rumah Laundry menggunakan Next.js dan MySQL.

## Fitur

- 📊 **Dashboard** - Ringkasan keuangan hari ini dan bulan ini
- 💰 **Pencatatan Pemasukan** - Catat pemasukan harian dengan kategori
- 💸 **Pencatatan Pengeluaran** - Catat pengeluaran harian dengan kategori
- 📅 **Laporan Bulanan** - Ringkasan dan breakdown keuangan per bulan
- 📱 **PWA (Progressive Web App)** - Bisa di-install sebagai aplikasi desktop/mobile
- 🔒 **Keamanan** - SQL injection protection, input sanitization, dan prepared statements

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: MySQL 8.0+
- **PWA**: @ducanh2912/next-pwa
- **Icons**: Lucide React

## Instalasi

### 1. Install Dependencies

```bash
cd /Users/xabdaz/Downloads/GIt/accounting-rumah-laundry
npm install
```

### 2. Setup Database

Jalankan migration SQL:

```bash
mysql -u root -p < database/migrations/001_initial_schema.sql
```

Atau import file `database/migrations/001_initial_schema.sql` melalui phpMyAdmin.

### 3. Konfigurasi Environment

Edit file `.env.local` dan sesuaikan dengan konfigurasi database Anda:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=accounting_db
```

### 4. Jalankan Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

### 5. Build Production

```bash
npm run build
npm start
```

## Struktur Database

### Tabel

1. **daily_income** - Menyimpan data pemasukan harian
2. **daily_expenses** - Menyimpan data pengeluaran harian
3. **monthly_summary** - Ringkasan keuangan bulanan (auto-update via trigger)
4. **budget_categories** - Kategori anggaran

### Triggers

Database menggunakan triggers untuk otomatis update `monthly_summary` ketika ada perubahan di tabel income/expenses.

## Keamanan

- ✅ Prepared statements untuk semua query database
- ✅ Input sanitization untuk mencegah XSS
- ✅ Connection pooling untuk manajemen koneksi database
- ✅ Environment variables untuk kredensial sensitif
- ✅ Validasi input pada server-side

## PWA

Aplikasi ini adalah PWA yang bisa di-install:

- **Desktop**: Klik icon install di address bar Chrome/Edge
- **Mobile**: Add to Home Screen dari browser menu

## Kategori

### Pemasukan
- Cuci Pakaian (laundry)
- Dry Cleaning (dry_cleaning)
- Setrika Saja (iron_only)
- Lainnya (other)

### Pengeluaran
- Operasional (operational)
- Gaji Karyawan (salary)
- Sewa Tempat (rent)
- Listrik & Air (utilities)
- Perlengkapan (supplies)
- Lainnya (other)

## Metode Pembayaran

- Tunai (cash)
- Transfer (transfer)
- QRIS (qris) - untuk pemasukan
- Lainnya (other)

## Troubleshooting

### Database Connection Error
Pastikan MySQL sudah berjalan dan kredensial di `.env.local` sudah benar.

### PWA tidak muncul install prompt
Pastikan service worker sudah terdaftar. Cek di DevTools > Application > Service Workers.

## License

MIT License - feel free to use and modify!
