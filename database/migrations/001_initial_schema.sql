-- Migration 001: Initial Schema
-- Created: 2026-03-15
-- Description: Create initial database tables for Rumah Laundry Accounting

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS accounting_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE accounting_db;

-- Table: daily_income (Pemasukan Harian)
-- Stores daily income transactions
CREATE TABLE IF NOT EXISTS daily_income (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date DATE NOT NULL COMMENT 'Tanggal transaksi',
    source VARCHAR(100) NOT NULL COMMENT 'Sumber pemasukan (contoh: Cuci Pakaian - Customer A)',
    amount DECIMAL(15, 2) NOT NULL COMMENT 'Jumlah pemasukan dalam Rupiah',
    payment_method ENUM('cash', 'transfer', 'qris', 'other') DEFAULT 'cash' COMMENT 'Metode pembayaran',
    description TEXT COMMENT 'Keterangan tambahan',
    category VARCHAR(50) DEFAULT 'laundry' COMMENT 'Kategori: laundry, dry_cleaning, iron_only, other',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_date (date),
    INDEX idx_category (category),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Tabel untuk menyimpan data pemasukan harian';

-- Table: daily_expenses (Pengeluaran Harian)
-- Stores daily expense transactions
CREATE TABLE IF NOT EXISTS daily_expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date DATE NOT NULL COMMENT 'Tanggal transaksi',
    expense_type VARCHAR(100) NOT NULL COMMENT 'Jenis pengeluaran (contoh: Pembelian Detergen)',
    amount DECIMAL(15, 2) NOT NULL COMMENT 'Jumlah pengeluaran dalam Rupiah',
    payment_method ENUM('cash', 'transfer', 'other') DEFAULT 'cash' COMMENT 'Metode pembayaran',
    description TEXT COMMENT 'Keterangan tambahan',
    category ENUM('operational', 'salary', 'rent', 'utilities', 'supplies', 'other')
        DEFAULT 'operational' COMMENT 'Kategori pengeluaran',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_date (date),
    INDEX idx_category (category),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Tabel untuk menyimpan data pengeluaran harian';

-- Table: monthly_summary (Ringkasan Bulanan)
-- Stores monthly financial summaries
CREATE TABLE IF NOT EXISTS monthly_summary (
    id INT AUTO_INCREMENT PRIMARY KEY,
    year_month VARCHAR(7) NOT NULL COMMENT 'Format: YYYY-MM',
    total_income DECIMAL(15, 2) DEFAULT 0 COMMENT 'Total pemasukan bulanan',
    total_expense DECIMAL(15, 2) DEFAULT 0 COMMENT 'Total pengeluaran bulanan',
    budget_plan DECIMAL(15, 2) DEFAULT 0 COMMENT 'Rencana anggaran bulanan',
    notes TEXT COMMENT 'Catatan tambahan',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uk_year_month (year_month),
    INDEX idx_year_month (year_month)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Tabel untuk menyimpan ringkasan keuangan bulanan';

-- Table: budget_categories (Kategori Budget)
-- Stores budget categories configuration
CREATE TABLE IF NOT EXISTS budget_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL COMMENT 'Nama kategori',
    monthly_budget DECIMAL(15, 2) DEFAULT 0 COMMENT 'Anggaran bulanan',
    category_type ENUM('income', 'expense') NOT NULL COMMENT 'Tipe kategori',
    is_active BOOLEAN DEFAULT TRUE COMMENT 'Status aktif/tidak',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_category_type (category_type),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Tabel untuk menyimpan kategori anggaran';

-- Insert default categories
INSERT INTO budget_categories (name, category_type, monthly_budget) VALUES
('Pendapatan Laundry', 'income', 0),
('Pendapatan Dry Cleaning', 'income', 0),
('Pendapatan Setrika', 'income', 0),
('Pendapatan Lainnya', 'income', 0),
('Gaji Karyawan', 'expense', 0),
('Sewa Tempat', 'expense', 0),
('Operasional', 'expense', 0),
('Listrik & Air', 'expense', 0),
('Perlengkapan', 'expense', 0),
('Pengeluaran Lainnya', 'expense', 0)
ON DUPLICATE KEY UPDATE name = name;

-- Create trigger to update monthly_summary on income insert
DELIMITER //
CREATE TRIGGER IF NOT EXISTS trg_income_insert
AFTER INSERT ON daily_income
FOR EACH ROW
BEGIN
    DECLARE v_year_month VARCHAR(7);
    SET v_year_month = DATE_FORMAT(NEW.date, '%Y-%m');

    INSERT INTO monthly_summary (year_month, total_income)
    VALUES (v_year_month, NEW.amount)
    ON DUPLICATE KEY UPDATE
        total_income = total_income + NEW.amount;
END//

-- Create trigger to update monthly_summary on income update
CREATE TRIGGER IF NOT EXISTS trg_income_update
AFTER UPDATE ON daily_income
FOR EACH ROW
BEGIN
    DECLARE v_old_year_month VARCHAR(7);
    DECLARE v_new_year_month VARCHAR(7);

    SET v_old_year_month = DATE_FORMAT(OLD.date, '%Y-%m');
    SET v_new_year_month = DATE_FORMAT(NEW.date, '%Y-%m');

    IF v_old_year_month = v_new_year_month THEN
        UPDATE monthly_summary
        SET total_income = total_income - OLD.amount + NEW.amount
        WHERE year_month = v_new_year_month;
    ELSE
        UPDATE monthly_summary
        SET total_income = total_income - OLD.amount
        WHERE year_month = v_old_year_month;

        INSERT INTO monthly_summary (year_month, total_income)
        VALUES (v_new_year_month, NEW.amount)
        ON DUPLICATE KEY UPDATE
            total_income = total_income + NEW.amount;
    END IF;
END//

-- Create trigger to update monthly_summary on income delete
CREATE TRIGGER IF NOT EXISTS trg_income_delete
AFTER DELETE ON daily_income
FOR EACH ROW
BEGIN
    DECLARE v_year_month VARCHAR(7);
    SET v_year_month = DATE_FORMAT(OLD.date, '%Y-%m');

    UPDATE monthly_summary
    SET total_income = total_income - OLD.amount
    WHERE year_month = v_year_month;
END//

-- Create trigger to update monthly_summary on expense insert
CREATE TRIGGER IF NOT EXISTS trg_expense_insert
AFTER INSERT ON daily_expenses
FOR EACH ROW
BEGIN
    DECLARE v_year_month VARCHAR(7);
    SET v_year_month = DATE_FORMAT(NEW.date, '%Y-%m');

    INSERT INTO monthly_summary (year_month, total_expense)
    VALUES (v_year_month, NEW.amount)
    ON DUPLICATE KEY UPDATE
        total_expense = total_expense + NEW.amount;
END//

-- Create trigger to update monthly_summary on expense update
CREATE TRIGGER IF NOT EXISTS trg_expense_update
AFTER UPDATE ON daily_expenses
FOR EACH ROW
BEGIN
    DECLARE v_old_year_month VARCHAR(7);
    DECLARE v_new_year_month VARCHAR(7);

    SET v_old_year_month = DATE_FORMAT(OLD.date, '%Y-%m');
    SET v_new_year_month = DATE_FORMAT(NEW.date, '%Y-%m');

    IF v_old_year_month = v_new_year_month THEN
        UPDATE monthly_summary
        SET total_expense = total_expense - OLD.amount + NEW.amount
        WHERE year_month = v_new_year_month;
    ELSE
        UPDATE monthly_summary
        SET total_expense = total_expense - OLD.amount
        WHERE year_month = v_old_year_month;

        INSERT INTO monthly_summary (year_month, total_expense)
        VALUES (v_new_year_month, NEW.amount)
        ON DUPLICATE KEY UPDATE
            total_expense = total_expense + NEW.amount;
    END IF;
END//

-- Create trigger to update monthly_summary on expense delete
CREATE TRIGGER IF NOT EXISTS trg_expense_delete
AFTER DELETE ON daily_expenses
FOR EACH ROW
BEGIN
    DECLARE v_year_month VARCHAR(7);
    SET v_year_month = DATE_FORMAT(OLD.date, '%Y-%m');

    UPDATE monthly_summary
    SET total_expense = total_expense - OLD.amount
    WHERE year_month = v_year_month;
END//
DELIMITER ;

-- Create views for easier querying
CREATE OR REPLACE VIEW view_daily_summary AS
SELECT
    date,
    COALESCE(SUM(CASE WHEN type = 'income' THEN amount END), 0) as total_income,
    COALESCE(SUM(CASE WHEN type = 'expense' THEN amount END), 0) as total_expense,
    COALESCE(SUM(CASE WHEN type = 'income' THEN amount END), 0) -
    COALESCE(SUM(CASE WHEN type = 'expense' THEN amount END), 0) as balance
FROM (
    SELECT date, amount, 'income' as type FROM daily_income
    UNION ALL
    SELECT date, amount, 'expense' as type FROM daily_expenses
) combined
GROUP BY date
ORDER BY date DESC;

-- Migration completed successfully
SELECT 'Migration 001 completed successfully' as status;
