export interface DailyIncome {
  id: number;
  date: string;
  source: string;
  amount: number;
  payment_method: 'cash' | 'transfer' | 'qris' | 'other';
  description: string | null;
  category: string;
  created_at: string;
}

export interface DailyExpense {
  id: number;
  date: string;
  expense_type: string;
  amount: number;
  payment_method: 'cash' | 'transfer' | 'other';
  description: string | null;
  category: string;
  created_at: string;
}

export interface MonthlySummary {
  year_month: string;
  total_income: number;
  total_expense: number;
  balance: number;
}

export interface DashboardStats {
  today: {
    income: number;
    expense: number;
    balance: number;
  };
  month: {
    income: number;
    expense: number;
    balance: number;
  };
  recentTransactions: (DailyIncome | DailyExpense)[];
}

export type PaymentMethod = 'cash' | 'transfer' | 'qris' | 'other';

export type ExpenseCategory =
  | 'operational'
  | 'salary'
  | 'rent'
  | 'utilities'
  | 'supplies'
  | 'other';

export type IncomeCategory =
  | 'laundry'
  | 'dry_cleaning'
  | 'iron_only'
  | 'other';
