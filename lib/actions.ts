'use server';

import { query, sanitizeInput, isValidDate, isValidAmount } from './db';
import { revalidatePath } from 'next/cache';

// Types - For database records (returned from queries)

// Types
// For database records (returned from queries)
export interface DailyIncomeRecord {
  id: number;
  date: string;
  source: string;
  amount: number;
  payment_method: 'cash' | 'transfer' | 'qris' | 'other';
  description?: string;
  category?: string;
  created_at: string;
}

export interface DailyExpenseRecord {
  id: number;
  date: string;
  expense_type: string;
  amount: number;
  payment_method: 'cash' | 'transfer' | 'other';
  description?: string;
  category?: string;
  created_at: string;
}

// For form input (without id and created_at)
export interface DailyIncome {
  date: string;
  source: string;
  amount: number;
  payment_method: 'cash' | 'transfer' | 'qris' | 'other';
  description?: string;
  category?: string;
}

export interface DailyExpense {
  date: string;
  expense_type: string;
  amount: number;
  payment_method: 'cash' | 'transfer' | 'other';
  description?: string;
  category?: string;
}

export interface MonthlySummary {
  year_month: string;
  total_income: number;
  total_expense: number;
  balance: number;
}

// ========== DAILY INCOME ACTIONS ==========

export async function getDailyIncome(date?: string) {
  try {
    let sql = 'SELECT * FROM daily_income ORDER BY date DESC, created_at DESC';
    let params: (string | number)[] = [];

    if (date && isValidDate(date)) {
      sql = 'SELECT * FROM daily_income WHERE date = ? ORDER BY created_at DESC';
      params = [date];
    }

    const results = await query<DailyIncomeRecord[]>(sql, params);
    return { success: true, data: results };
  } catch (error) {
    return { success: false, error: 'Failed to fetch income data' };
  }
}

export async function addDailyIncome(data: DailyIncome) {
  try {
    // Validation
    if (!isValidDate(data.date)) {
      return { success: false, error: 'Invalid date format' };
    }
    if (!isValidAmount(data.amount)) {
      return { success: false, error: 'Invalid amount' };
    }
    if (!data.source || data.source.trim() === '') {
      return { success: false, error: 'Source is required' };
    }

    const sanitizedSource = sanitizeInput(data.source);
    const sanitizedDescription = data.description ? sanitizeInput(data.description) : '';

    const sql = `
      INSERT INTO daily_income (date, source, amount, payment_method, description, category)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const params = [
      data.date,
      sanitizedSource,
      data.amount,
      data.payment_method || 'cash',
      sanitizedDescription,
      data.category || 'laundry'
    ];

    await query(sql, params);
    revalidatePath('/');
    return { success: true, message: 'Income added successfully' };
  } catch (error) {
    console.error('Add income error:', error);
    return { success: false, error: 'Failed to add income' };
  }
}

export async function deleteDailyIncome(id: number) {
  try {
    if (!id || id <= 0) {
      return { success: false, error: 'Invalid ID' };
    }

    await query('DELETE FROM daily_income WHERE id = ?', [id]);
    revalidatePath('/');
    return { success: true, message: 'Income deleted successfully' };
  } catch (error) {
    return { success: false, error: 'Failed to delete income' };
  }
}

// ========== DAILY EXPENSE ACTIONS ==========

export async function getDailyExpenses(date?: string) {
  try {
    let sql = 'SELECT * FROM daily_expenses ORDER BY date DESC, created_at DESC';
    let params: (string | number)[] = [];

    if (date && isValidDate(date)) {
      sql = 'SELECT * FROM daily_expenses WHERE date = ? ORDER BY created_at DESC';
      params = [date];
    }

    const results = await query<DailyExpenseRecord[]>(sql, params);
    return { success: true, data: results };
  } catch (error) {
    return { success: false, error: 'Failed to fetch expense data' };
  }
}

export async function addDailyExpense(data: DailyExpense) {
  try {
    // Validation
    if (!isValidDate(data.date)) {
      return { success: false, error: 'Invalid date format' };
    }
    if (!isValidAmount(data.amount)) {
      return { success: false, error: 'Invalid amount' };
    }
    if (!data.expense_type || data.expense_type.trim() === '') {
      return { success: false, error: 'Expense type is required' };
    }

    const sanitizedType = sanitizeInput(data.expense_type);
    const sanitizedDescription = data.description ? sanitizeInput(data.description) : '';

    const sql = `
      INSERT INTO daily_expenses (date, expense_type, amount, payment_method, description, category)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const params = [
      data.date,
      sanitizedType,
      data.amount,
      data.payment_method || 'cash',
      sanitizedDescription,
      data.category || 'operational'
    ];

    await query(sql, params);
    revalidatePath('/');
    return { success: true, message: 'Expense added successfully' };
  } catch (error) {
    console.error('Add expense error:', error);
    return { success: false, error: 'Failed to add expense' };
  }
}

export async function deleteDailyExpense(id: number) {
  try {
    if (!id || id <= 0) {
      return { success: false, error: 'Invalid ID' };
    }

    await query('DELETE FROM daily_expenses WHERE id = ?', [id]);
    revalidatePath('/');
    return { success: true, message: 'Expense deleted successfully' };
  } catch (error) {
    return { success: false, error: 'Failed to delete expense' };
  }
}

// ========== MONTHLY SUMMARY ACTIONS ==========

export async function getMonthlySummary(yearMonth?: string) {
  try {
    // Get current month if not specified
    if (!yearMonth) {
      const now = new Date();
      yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    }

    // Get income and expense totals for the month
    const incomeSql = `
      SELECT COALESCE(SUM(amount), 0) as total
      FROM daily_income
      WHERE DATE_FORMAT(date, '%Y-%m') = ?
    `;

    const expenseSql = `
      SELECT COALESCE(SUM(amount), 0) as total
      FROM daily_expenses
      WHERE DATE_FORMAT(date, '%Y-%m') = ?
    `;

    const [incomeResult] = await query<{ total: number }[]>(incomeSql, [yearMonth]);
    const [expenseResult] = await query<{ total: number }[]>(expenseSql, [yearMonth]);

    const totalIncome = Number(incomeResult?.total || 0);
    const totalExpense = Number(expenseResult?.total || 0);

    return {
      success: true,
      data: {
        year_month: yearMonth,
        total_income: totalIncome,
        total_expense: totalExpense,
        balance: totalIncome - totalExpense
      }
    };
  } catch (error) {
    console.error('Get monthly summary error:', error);
    return { success: false, error: 'Failed to fetch monthly summary' };
  }
}

export async function getYearlySummary(year: number) {
  try {
    const months = [];
    for (let i = 1; i <= 12; i++) {
      const month = `${year}-${String(i).padStart(2, '0')}`;
      const result = await getMonthlySummary(month);
      if (result.success && result.data) {
        months.push(result.data);
      }
    }
    return { success: true, data: months };
  } catch (error) {
    return { success: false, error: 'Failed to fetch yearly summary' };
  }
}

// ========== DASHBOARD STATS ==========

export async function getDashboardStats() {
  try {
    const today = new Date().toISOString().split('T')[0];
    const currentMonth = today.substring(0, 7);

    // Today's income
    const [todayIncome] = await query<{ total: number }[]>(
      'SELECT COALESCE(SUM(amount), 0) as total FROM daily_income WHERE date = ?',
      [today]
    );

    // Today's expense
    const [todayExpense] = await query<{ total: number }[]>(
      'SELECT COALESCE(SUM(amount), 0) as total FROM daily_expenses WHERE date = ?',
      [today]
    );

    // Monthly income
    const [monthIncome] = await query<{ total: number }[]>(
      "SELECT COALESCE(SUM(amount), 0) as total FROM daily_income WHERE DATE_FORMAT(date, '%Y-%m') = ?",
      [currentMonth]
    );

    // Monthly expense
    const [monthExpense] = await query<{ total: number }[]>(
      "SELECT COALESCE(SUM(amount), 0) as total FROM daily_expenses WHERE DATE_FORMAT(date, '%Y-%m') = ?",
      [currentMonth]
    );

    // Recent transactions (last 10)
    const recentIncome = await query(
      'SELECT *, "income" as type FROM daily_income ORDER BY created_at DESC LIMIT 5',
      []
    );

    const recentExpenses = await query(
      'SELECT *, "expense" as type FROM daily_expenses ORDER BY created_at DESC LIMIT 5',
      []
    );

    return {
      success: true,
      data: {
        today: {
          income: Number(todayIncome?.total || 0),
          expense: Number(todayExpense?.total || 0),
          balance: Number(todayIncome?.total || 0) - Number(todayExpense?.total || 0)
        },
        month: {
          income: Number(monthIncome?.total || 0),
          expense: Number(monthExpense?.total || 0),
          balance: Number(monthIncome?.total || 0) - Number(monthExpense?.total || 0)
        },
        recentTransactions: [...(recentIncome as any[]), ...(recentExpenses as any[])]
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .slice(0, 10)
      }
    };
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return { success: false, error: 'Failed to fetch dashboard stats' };
  }
}

// ========== EXPENSE BREAKDOWN ==========

export async function getExpenseBreakdown(yearMonth?: string) {
  try {
    if (!yearMonth) {
      const now = new Date();
      yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    }

    const sql = `
      SELECT
        category,
        COALESCE(SUM(amount), 0) as total,
        COUNT(*) as count
      FROM daily_expenses
      WHERE DATE_FORMAT(date, '%Y-%m') = ?
      GROUP BY category
      ORDER BY total DESC
    `;

    const results = await query<{ category: string; total: number; count: number }[]>(sql, [yearMonth]);
    return { success: true, data: results };
  } catch (error) {
    return { success: false, error: 'Failed to fetch expense breakdown' };
  }
}

// ========== INCOME BREAKDOWN ==========

export async function getIncomeBreakdown(yearMonth?: string) {
  try {
    if (!yearMonth) {
      const now = new Date();
      yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    }

    const sql = `
      SELECT
        category,
        COALESCE(SUM(amount), 0) as total,
        COUNT(*) as count
      FROM daily_income
      WHERE DATE_FORMAT(date, '%Y-%m') = ?
      GROUP BY category
      ORDER BY total DESC
    `;

    const results = await query<{ category: string; total: number; count: number }[]>(sql, [yearMonth]);
    return { success: true, data: results };
  } catch (error) {
    return { success: false, error: 'Failed to fetch income breakdown' };
  }
}
