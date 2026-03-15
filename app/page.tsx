import { Suspense } from 'react';
import { getDashboardStats } from '@/lib/actions';
import StatCard from '@/components/dashboard/StatCard';
import TransactionList from '@/components/transactions/TransactionList';
import Card from '@/components/ui/Card';
import Link from 'next/link';
import { Plus, ArrowRight, TrendingUp, TrendingDown, Calendar, Wallet } from 'lucide-react';

async function DashboardStats() {
  const result = await getDashboardStats();

  if (!result.success || !result.data) {
    return (
      <div className="p-4 bg-red-50 text-red-600 rounded-lg">
        Gagal memuat data dashboard. Silakan periksa koneksi database.
      </div>
    );
  }

  const { today, month } = result.data;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard title="Pemasukan Hari Ini" amount={today.income} type="income" />
      <StatCard title="Pengeluaran Hari Ini" amount={today.expense} type="expense" />
      <StatCard title="Pemasukan Bulan Ini" amount={month.income} type="income" />
      <StatCard title="Pengeluaran Bulan Ini" amount={month.expense} type="expense" />
    </div>
  );
}

async function RecentTransactions() {
  const result = await getDashboardStats();

  if (!result.success || !result.data) {
    return (
      <div className="p-4 bg-red-50 text-red-600 rounded-lg">
        Gagal memuat transaksi
      </div>
    );
  }

  const recentTransactions = result.data.recentTransactions.map((t: any) => ({
    ...t,
    source: t.source || t.expense_type,
    type: t.type || (t.expense_type ? 'expense' : 'income'),
  }));

  const incomeTransactions = recentTransactions.filter((t: any) => t.type === 'income');
  const expenseTransactions = recentTransactions.filter((t: any) => t.type === 'expense');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Recent Income */}
      <Card
        title="Pemasukan Terbaru"
        headerAction={
          <Link
            href="/transactions?type=income"
            className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            Lihat Semua <ArrowRight size={16} />
          </Link>
        }
      >
        <TransactionList
          transactions={incomeTransactions.slice(0, 5)}
          type="income"
        />
      </Card>

      {/* Recent Expenses */}
      <Card
        title="Pengeluaran Terbaru"
        headerAction={
          <Link
            href="/transactions?type=expense"
            className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            Lihat Semua <ArrowRight size={16} />
          </Link>
        }
      >
        <TransactionList
          transactions={expenseTransactions.slice(0, 5)}
          type="expense"
        />
      </Card>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Ringkasan keuangan hari ini</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/add?type=income"
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <TrendingUp size={18} />
            <span className="hidden sm:inline">Pemasukan</span>
            <span className="sm:hidden">Masuk</span>
          </Link>
          <Link
            href="/add?type=expense"
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <TrendingDown size={18} />
            <span className="hidden sm:inline">Pengeluaran</span>
            <span className="sm:hidden">Keluar</span>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-32 bg-gray-200 rounded-xl animate-pulse"
              />
            ))}
          </div>
        }
      >
        <DashboardStats />
      </Suspense>

      {/* Recent Transactions */}
      <Suspense fallback={<div className="h-64 bg-gray-200 rounded-xl animate-pulse" />}>
        <RecentTransactions />
      </Suspense>

      {/* Quick Actions */}
      <Card title="Aksi Cepat">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <QuickActionButton
            href="/add?type=income"
            icon={TrendingUp}
            label="Tambah Pemasukan"
            color="green"
          />
          <QuickActionButton
            href="/add?type=expense"
            icon={TrendingDown}
            label="Tambah Pengeluaran"
            color="red"
          />
          <QuickActionButton
            href="/transactions"
            icon={Calendar}
            label="Lihat Transaksi"
            color="blue"
          />
          <QuickActionButton
            href="/monthly"
            icon={Wallet}
            label="Laporan Bulanan"
            color="purple"
          />
        </div>
      </Card>
    </div>
  );
}

function QuickActionButton({
  href,
  icon: Icon,
  label,
  color,
}: {
  href: string;
  icon: any;
  label: string;
  color: 'green' | 'red' | 'blue' | 'purple';
}) {
  const colors = {
    green: 'bg-green-50 text-green-600 hover:bg-green-100',
    red: 'bg-red-50 text-red-600 hover:bg-red-100',
    blue: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
    purple: 'bg-purple-50 text-purple-600 hover:bg-purple-100',
  };

  return (
    <Link
      href={href}
      className={`flex flex-col items-center gap-3 p-4 rounded-xl transition-colors ${colors[color]}`}
    >
      <div className="p-3 bg-white rounded-lg shadow-sm">
        <Icon size={24} />
      </div>
      <span className="text-sm font-medium text-center">{label}</span>
    </Link>
  );
}
