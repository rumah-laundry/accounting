'use client';

import { useState } from 'react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import { addDailyIncome, addDailyExpense } from '@/lib/actions';

interface TransactionFormProps {
  type: 'income' | 'expense';
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function TransactionForm({ type, onSuccess, onCancel }: TransactionFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    source: '',
    expense_type: '',
    amount: '',
    payment_method: 'cash',
    description: '',
    category: type === 'income' ? 'laundry' : 'operational',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const amount = parseFloat(formData.amount);
      if (isNaN(amount) || amount <= 0) {
        setError('Jumlah harus lebih dari 0');
        setIsLoading(false);
        return;
      }

      let result;
      if (type === 'income') {
        result = await addDailyIncome({
          date: formData.date,
          source: formData.source,
          amount,
          payment_method: formData.payment_method as any,
          description: formData.description,
          category: formData.category,
        });
      } else {
        result = await addDailyExpense({
          date: formData.date,
          expense_type: formData.expense_type,
          amount,
          payment_method: formData.payment_method as any,
          description: formData.description,
          category: formData.category,
        });
      }

      if (result.success) {
        setFormData({
          date: new Date().toISOString().split('T')[0],
          source: '',
          expense_type: '',
          amount: '',
          payment_method: 'cash',
          description: '',
          category: type === 'income' ? 'laundry' : 'operational',
        });
        onSuccess?.();
      } else {
        setError(result.error || 'Gagal menyimpan data');
      }
    } catch (err) {
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const incomeCategories = [
    { value: 'laundry', label: 'Cuci Pakaian' },
    { value: 'dry_cleaning', label: 'Dry Cleaning' },
    { value: 'iron_only', label: 'Setrika Saja' },
    { value: 'other', label: 'Lainnya' },
  ];

  const expenseCategories = [
    { value: 'operational', label: 'Operasional' },
    { value: 'salary', label: 'Gaji Karyawan' },
    { value: 'rent', label: 'Sewa Tempat' },
    { value: 'utilities', label: 'Listrik & Air' },
    { value: 'supplies', label: 'Perlengkapan' },
    { value: 'other', label: 'Lainnya' },
  ];

  const paymentMethods = [
    { value: 'cash', label: 'Tunai' },
    { value: 'transfer', label: 'Transfer' },
    { value: 'qris', label: 'QRIS' },
    { value: 'other', label: 'Lainnya' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      <Input
        label="Tanggal"
        type="date"
        value={formData.date}
        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
        required
      />

      {type === 'income' ? (
        <Input
          label="Sumber Pendapatan"
          placeholder="Contoh: Cuci Pakaian - Customer A"
          value={formData.source}
          onChange={(e) => setFormData({ ...formData, source: e.target.value })}
          required
        />
      ) : (
        <Input
          label="Jenis Pengeluaran"
          placeholder="Contoh: Pembelian Detergen"
          value={formData.expense_type}
          onChange={(e) => setFormData({ ...formData, expense_type: e.target.value })}
          required
        />
      )}

      <Input
        label="Jumlah (Rp)"
        type="number"
        placeholder="0"
        value={formData.amount}
        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
        required
        min="0"
      />

      <Select
        label="Metode Pembayaran"
        value={formData.payment_method}
        onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
        options={paymentMethods}
        required
      />

      <Select
        label="Kategori"
        value={formData.category}
        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
        options={type === 'income' ? incomeCategories : expenseCategories}
        required
      />

      <Input
        label="Keterangan (Opsional)"
        placeholder="Tambahkan keterangan..."
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
      />

      <div className="flex gap-3 pt-4">
        <Button
          type="submit"
          variant="primary"
          disabled={isLoading}
          className="flex-1"
        >
          {isLoading ? 'Menyimpan...' : 'Simpan'}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            Batal
          </Button>
        )}
      </div>
    </form>
  );
}
