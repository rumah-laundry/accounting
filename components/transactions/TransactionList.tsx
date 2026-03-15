'use client';

import { useState } from 'react';
import { Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { deleteDailyIncome, deleteDailyExpense, DailyIncomeRecord, DailyExpenseRecord } from '@/lib/actions';
import Button from '../ui/Button';

interface TransactionListProps {
  transactions: (DailyIncomeRecord | DailyExpenseRecord)[];
  type: 'income' | 'expense';
  onRefresh?: () => void;
}

export default function TransactionList({ transactions, type, onRefresh }: TransactionListProps) {
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) return;

    setDeletingId(id);
    try {
      const result = type === 'income'
        ? await deleteDailyIncome(id)
        : await deleteDailyExpense(id);

      if (result.success) {
        onRefresh?.();
      } else {
        alert(result.error || 'Gagal menghapus transaksi');
      }
    } catch (error) {
      alert('Terjadi kesalahan');
    } finally {
      setDeletingId(null);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getPaymentMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      cash: 'Tunai',
      transfer: 'Transfer',
      qris: 'QRIS',
      other: 'Lainnya',
    };
    return labels[method] || method;
  };

  const getCategoryLabel = (category?: string) => {
    if (!category) return '-';
    const labels: Record<string, string> = {
      laundry: 'Cuci Pakaian',
      dry_cleaning: 'Dry Cleaning',
      iron_only: 'Setrika',
      operational: 'Operasional',
      salary: 'Gaji',
      rent: 'Sewa',
      utilities: 'Listrik & Air',
      supplies: 'Perlengkapan',
      other: 'Lainnya',
    };
    return labels[category] || category;
  };

  if (transactions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Belum ada transaksi {type === 'income' ? 'pemasukan' : 'pengeluaran'}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      {/* Desktop View */}
      <table className="w-full hidden md:table">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{ type === 'income' ? 'Sumber' : 'Jenis'}</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kategori</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Metode</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Jumlah</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {transactions.map((transaction) => (
            <tr key={transaction.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-sm">{formatDate(transaction.date)}</td>
              <td className="px-4 py-3 text-sm font-medium">
                {(transaction as any).source || (transaction as any).expense_type}
              </td>
              <td className="px-4 py-3 text-sm">
                <span className="px-2 py-1 text-xs rounded-full bg-gray-100">
                  {getCategoryLabel(transaction.category)}
                </span>
              </td>
              <td className="px-4 py-3 text-sm">{getPaymentMethodLabel(transaction.payment_method)}</td>
              <td className={`px-4 py-3 text-sm font-semibold text-right ${
                type === 'income' ? 'text-green-600' : 'text-red-600'
              }`}>
                {type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
              </td>
              <td className="px-4 py-3 text-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(transaction.id)}
                  disabled={deletingId === transaction.id}
                  className="border-red-300 text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile View */}
      <div className="md:hidden space-y-3">
        {transactions.map((transaction) => (
          <div
            key={transaction.id}
            className="bg-white border rounded-lg p-4 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${
                  type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                }`}>
                  {type === 'income' ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {(transaction as any).source || (transaction as any).expense_type}
                  </p>
                  <p className="text-xs text-gray-500">{formatDate(transaction.date)}</p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(transaction.id)}
                disabled={deletingId === transaction.id}
                className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
              >
                <Trash2 size={18} />
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex gap-2">
                <span className="px-2 py-1 text-xs rounded-full bg-gray-100">
                  {getCategoryLabel(transaction.category)}
                </span>
                <span className="px-2 py-1 text-xs rounded-full bg-blue-50 text-blue-600">
                  {getPaymentMethodLabel(transaction.payment_method)}
                </span>
              </div>
              <p className={`font-semibold ${
                type === 'income' ? 'text-green-600' : 'text-red-600'
              }`}>
                {type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
