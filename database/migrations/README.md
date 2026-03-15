# Database Migrations

## Cara Menjalankan Migration

### Opsi 1: Menggunakan MySQL Command Line
```bash
mysql -u root -p < database/migrations/001_initial_schema.sql
```

### Opsi 2: Menggunakan phpMyAdmin
1. Buka phpMyAdmin
2. Pilih tab "Import"
3. Pilih file `001_initial_schema.sql`
4. Klik "Go"

### Opsi 3: Setup Otomatis dengan Script
```bash
# Jalankan dari root project
mysql -u root -p -e "source database/migrations/001_initial_schema.sql"
```

## Skema Database

### Tabel: `daily_income`
Menyimpan data pemasukan harian.
- `id`: Primary key
- `date`: Tanggal transaksi
- `source`: Sumber pemasukan
- `amount`: Jumlah pemasukan
- `payment_method`: Metode pembayaran (cash, transfer, qris, other)
- `description`: Keterangan tambahan
- `category`: Kategori (laundry, dry_cleaning, iron_only, other)

### Tabel: `daily_expenses`
Menyimpan data pengeluaran harian.
- `id`: Primary key
- `date`: Tanggal transaksi
- `expense_type`: Jenis pengeluaran
- `amount`: Jumlah pengeluaran
- `payment_method`: Metode pembayaran (cash, transfer, other)
- `description`: Keterangan tambahan
- `category`: Kategori (operational, salary, rent, utilities, supplies, other)

### Tabel: `monthly_summary`
Menyimpan ringkasan keuangan bulanan (diupdate otomatis via trigger).
- `id`: Primary key
- `year_month`: Format YYYY-MM
- `total_income`: Total pemasukan bulanan
- `total_expense`: Total pengeluaran bulanan
- `budget_plan`: Rencana anggaran

### Tabel: `budget_categories`
Menyimpan kategori anggaran.
- `id`: Primary key
- `name`: Nama kategori
- `monthly_budget`: Anggaran bulanan
- `category_type`: Tipe (income/expense)
- `is_active`: Status aktif

## Triggers
Trigger otomatis di database:
- `trg_income_insert/update/delete`: Update monthly_summary saat ada perubahan di daily_income
- `trg_expense_insert/update/delete`: Update monthly_summary saat ada perubahan di daily_expenses

## Views
- `view_daily_summary`: View ringkasan harian pemasukan dan pengeluaran
