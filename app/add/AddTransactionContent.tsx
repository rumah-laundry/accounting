'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import TransactionForm from '@/components/transactions/TransactionForm';
import { TrendingUp, TrendingDown, ArrowLeft } from 'lucide-react';

export default function AddTransactionContent() {
  const searchParams = useSearchParams();
  const initialType = searchParams.get('type') as 'income' | 'expense' || 'income';
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>(initialType);

  return (
    <>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link
          href="/"
          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tambah Transaksi</h1>
          <p className="text-gray-600">Catat pemasukan atau pengeluaran baru</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <TabButton
          active={activeTab === 'income'}
          onClick={() => setActiveTab('income')}
          icon={TrendingUp}
          label="Pemasukan"
          color="green"
        />
        <TabButton
          active={activeTab === 'expense'}
          onClick={() => setActiveTab('expense')}
          icon={TrendingDown}
          label="Pengeluaran"
          color="red"
        />
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <TransactionForm
          type={activeTab}
          onSuccess={() => {
            // Refresh will happen automatically due to revalidatePath
          }}
        />
      </div>
    </>
  );
}

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: any;
  label: string;
  color: 'green' | 'red';
}

function TabButton({ active, onClick, icon: Icon, label, color }: TabButtonProps) {
  const colors = {
    green: {
      active: 'bg-green-50 border-green-200 text-green-700',
      inactive: 'bg-white border-gray-200 text-gray-600 hover:bg-green-50',
    },
    red: {
      active: 'bg-red-50 border-red-200 text-red-700',
      inactive: 'bg-white border-gray-200 text-gray-600 hover:bg-red-50',
    },
  };

  return (
    <button
      onClick={onClick}
      className={`
        flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 font-medium transition-all
        ${active ? colors[color].active : colors[color].inactive}
      `}
    >
      <Icon size={20} />
      <span>{label}</span>
    </button>
  );
}
