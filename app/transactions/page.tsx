import { Suspense } from 'react';
import Link from 'next/link';
import { getDailyIncome, getDailyExpenses } from '@/lib/actions';
import TransactionList from '@/components/transactions/TransactionList';
import Card from '@/components/ui/Card';
import { Plus, TrendingUp, TrendingDown } from 'lucide-react';

interface TransactionsPageProps {
  searchParams: { type?: string };
}

async function TransactionsData({ type }: { type?: string }) {
  const [incomeResult, expenseResult] = await Promise.all([
    getDailyIncome(),
    getDailyExpenses(),
  ]);

  const incomeData = incomeResult.success ? incomeResult.data || [] : [];
  const expenseData = expenseResult.success ? expenseResult.data || [] : [];

  return (
    <div className="space-y-6">
      {(type === 'income' || !type) && (
        <Card
          title="Pemasukan"
          headerAction={
            <Link
              href="/add?type=income"
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus size={16} />
              Tambah
            </Link>
          }
        >
          <TransactionList transactions={incomeData} type="income" />
        </Card>
      )}

      {(type === 'expense' || !type) && (
        <Card
          title="Pengeluaran"
          headerAction={
            <Link
              href="/add?type=expense"
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
            >
              <Plus size={16} />
              Tambah
            </Link>
          }
        >
          <TransactionList transactions={expenseData} type="expense" />
        </Card>
      )}
    </div>
  );
}

export default function TransactionsPage({ searchParams }: TransactionsPageProps) {
  const type = searchParams.type;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Daftar Transaksi</h1>
          <p className="text-gray-600">Kelola semua transaksi pemasukan dan pengeluaran</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/add?type=income"
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <TrendingUp size={18} />
            <span className="hidden sm:inline">Pemasukan</span>
          </Link>
          <Link
            href="/add?type=expense"
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <TrendingDown size={18} />
            <span className="hidden sm:inline">Pengeluaran</span>
          </Link>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <FilterTab href="/transactions" label="Semua" active={!type} />
        <FilterTab href="/transactions?type=income" label="Pemasukan" active={type === 'income'} />
        <FilterTab href="/transactions?type=expense" label="Pengeluaran" active={type === 'expense'} />
      </div>

      {/* Transactions */}
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-96 bg-gray-200 rounded-xl animate-pulse" />
          </div>
        }
      >
        <TransactionsData type={type} />
      </Suspense>
    </div>
  );
}

function FilterTab({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
        active
          ? 'border-blue-600 text-blue-600'
          : 'border-transparent text-gray-600 hover:text-gray-900'
      }`}
    >
      {label}
    </Link>
  );
}
