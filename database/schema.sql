-- Database Schema for Accounting
-- Run this script to initialize the database

CREATE DATABASE IF NOT EXISTS accounting_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE accounting_db;

-- Table for daily income (pemasukan harian)
CREATE TABLE IF NOT EXISTS daily_income (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date DATE NOT NULL,
    source VARCHAR(100) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    payment_method ENUM('cash', 'transfer', 'qris', 'other') DEFAULT 'cash',
    description TEXT,
    category VARCHAR(50) DEFAULT 'sales',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_date (date),
    INDEX idx_category (category)
) ENGINE=InnoDB;

-- Table for daily expenses (pengeluaran harian)
CREATE TABLE IF NOT EXISTS daily_expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date DATE NOT NULL,
    expense_type VARCHAR(100) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    payment_method ENUM('cash', 'transfer', 'other') DEFAULT 'cash',
    description TEXT,
    category ENUM('operational', 'salary', 'rent', 'utilities', 'supplies', 'other') DEFAULT 'operational',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_date (date),
    INDEX idx_category (category)
) ENGINE=InnoDB;

-- Table for monthly summary
CREATE TABLE IF NOT EXISTS monthly_summary (
    id INT AUTO_INCREMENT PRIMARY KEY,
    year_month VARCHAR(7) NOT NULL UNIQUE, -- Format: YYYY-MM
    total_income DECIMAL(15, 2) DEFAULT 0,
    total_expense DECIMAL(15, 2) DEFAULT 0,
    budget_plan DECIMAL(15, 2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_year_month (year_month)
) ENGINE=InnoDB;

-- Table for budget categories
CREATE TABLE IF NOT EXISTS budget_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    monthly_budget DECIMAL(15, 2) DEFAULT 0,
    category_type ENUM('income', 'expense') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Insert default budget categories
INSERT INTO budget_categories (name, category_type, monthly_budget) VALUES
('Penjualan Produk', 'income', 0),
('Jasa', 'income', 0),
('Pendapatan Lainnya', 'income', 0),
('Gaji Karyawan', 'expense', 0),
('Sewa Tempat', 'expense', 0),
('Operasional', 'expense', 0),
('Listrik & Air', 'expense', 0),
('Perlengkapan', 'expense', 0)
ON DUPLICATE KEY UPDATE name=name;
