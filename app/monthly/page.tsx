import { Suspense } from 'react';
import { getMonthlySummary, getExpenseBreakdown, getIncomeBreakdown } from '@/lib/actions';
import Card from '@/components/ui/Card';
import StatCard from '@/components/dashboard/StatCard';

async function MonthlyData() {
  const now = new Date();
  const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const [summaryResult, expenseBreakdownResult, incomeBreakdownResult] = await Promise.all([
    getMonthlySummary(yearMonth),
    getExpenseBreakdown(yearMonth),
    getIncomeBreakdown(yearMonth),
  ]);

  if (!summaryResult.success || !summaryResult.data) {
    return (
      <div className="p-4 bg-red-50 text-red-600 rounded-lg">
        Gagal memuat data bulanan. Silakan periksa koneksi database.
      </div>
    );
  }

  const summary = summaryResult.data;
  const expenseBreakdown = expenseBreakdownResult.success ? expenseBreakdownResult.data || [] : [];
  const incomeBreakdown = incomeBreakdownResult.success ? incomeBreakdownResult.data || [] : [];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const [year, month] = summary.year_month.split('-');
  const monthName = monthNames[parseInt(month) - 1];

  return (
    <div className="space-y-6">
      {/* Month Header */}
      <div className="text-center py-4">
        <h2 className="text-xl font-bold text-gray-800">
          {monthName} {year}
        </h2>
        <p className="text-gray-600">Laporan Keuangan Bulanan</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Pemasukan" amount={summary.total_income} type="income" />
        <StatCard title="Total Pengeluaran" amount={summary.total_expense} type="expense" />
        <StatCard title="Saldo" amount={summary.balance} type="balance" />
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income Breakdown */}
        <Card title="Rincian Pemasukan">
          {incomeBreakdown.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Belum ada data pemasukan</p>
          ) : (
            <div className="space-y-3">
              {incomeBreakdown.map((item) => (
                <div
                  key={item.category}
                  className="flex items-center justify-between p-3 bg-green-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-800 capitalize">{item.category}</p>
                    <p className="text-sm text-gray-600">{item.count} transaksi</p>
                  </div>
                  <p className="font-semibold text-green-600">
                    {formatCurrency(Number(item.total))}
                  </p>
                </div>
              ))}
              <div className="pt-3 border-t border-gray-200">
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-green-600">{formatCurrency(summary.total_income)}</span>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Expense Breakdown */}
        <Card title="Rincian Pengeluaran">
          {expenseBreakdown.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Belum ada data pengeluaran</p>
          ) : (
            <div className="space-y-3">
              {expenseBreakdown.map((item) => (
                <div
                  key={item.category}
                  className="flex items-center justify-between p-3 bg-red-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-800 capitalize">{item.category}</p>
                    <p className="text-sm text-gray-600">{item.count} transaksi</p>
                  </div>
                  <p className="font-semibold text-red-600">
                    {formatCurrency(Number(item.total))}
                  </p>
                </div>
              ))}
              <div className="pt-3 border-t border-gray-200">
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-red-600">{formatCurrency(summary.total_expense)}</span>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Summary Table */}
      <Card title="Ringkasan Keuangan">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Keterangan</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Jumlah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr>
                <td className="px-4 py-3 text-sm">Total Pemasukan</td>
                <td className="px-4 py-3 text-sm text-right font-medium text-green-600">
                  {formatCurrency(summary.total_income)}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-sm">Total Pengeluaran</td>
                <td className="px-4 py-3 text-sm text-right font-medium text-red-600">
                  {formatCurrency(summary.total_expense)}
                </td>
              </tr>
              <tr className="bg-gray-50">
                <td className="px-4 py-3 text-sm font-bold">Saldo (Laba/Rugi)</td>
                <td
                  className={`px-4 py-3 text-sm text-right font-bold ${
                    summary.balance >= 0 ? 'text-blue-600' : 'text-orange-600'
                  }`}
                >
                  {formatCurrency(summary.balance)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export default function MonthlyPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Laporan Bulanan</h1>
        <p className="text-gray-600">Ringkasan keuangan bulan ini</p>
      </div>

      {/* Data */}
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-xl animate-pulse" />
              ))}
            </div>
            <div className="h-96 bg-gray-200 rounded-xl animate-pulse" />
          </div>
        }
      >
        <MonthlyData />
      </Suspense>
    </div>
  );
}
