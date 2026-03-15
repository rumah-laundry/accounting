'use client';

import { TrendingUp, TrendingDown, Wallet, Calendar } from 'lucide-react';

interface StatCardProps {
  title: string;
  amount: number;
  type: 'income' | 'expense' | 'balance' | 'daily';
  trend?: number;
  prefix?: string;
}

export default function StatCard({ title, amount, type, trend, prefix = 'Rp' }: StatCardProps) {
  const icons = {
    income: TrendingUp,
    expense: TrendingDown,
    balance: Wallet,
    daily: Calendar,
  };

  const colors = {
    income: 'bg-green-50 border-green-200 text-green-800',
    expense: 'bg-red-50 border-red-200 text-red-800',
    balance: amount >= 0 ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-orange-50 border-orange-200 text-orange-800',
    daily: 'bg-purple-50 border-purple-200 text-purple-800',
  };

  const iconColors = {
    income: 'text-green-600',
    expense: 'text-red-600',
    balance: amount >= 0 ? 'text-blue-600' : 'text-orange-600',
    daily: 'text-purple-600',
  };

  const Icon = icons[type];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className={`rounded-xl border p-5 ${colors[type]}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium opacity-80">{title}</p>
          <p className="text-2xl font-bold mt-1">{formatCurrency(amount)}</p>
          {trend !== undefined && (
            <div className="flex items-center mt-2 text-sm">
              <span className={trend >= 0 ? 'text-green-600' : 'text-red-600'}>
                {trend >= 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}%
              </span>
              <span className="ml-2 opacity-60">vs bulan lalu</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg bg-white/50 ${iconColors[type]}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}
