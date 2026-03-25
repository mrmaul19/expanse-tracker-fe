'use client';

import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { Summary } from '@/types';

interface SummaryCardsProps {
  summary: Summary | null;
  loading?: boolean;
}

export function SummaryCards({ summary, loading }: SummaryCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="stat-card">
            <div className="h-4 w-20 shimmer rounded" />
            <div className="h-8 w-32 shimmer rounded mt-2" />
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: 'Total Pemasukan',
      value: summary?.totalIncome || 0,
      icon: TrendingUp,
      iconBg: 'bg-primary-500/20',
      iconColor: 'text-primary-400',
      valueColor: 'text-primary-400',
      trend: ArrowUpRight,
    },
    {
      label: 'Total Pengeluaran',
      value: summary?.totalExpense || 0,
      icon: TrendingDown,
      iconBg: 'bg-red-500/20',
      iconColor: 'text-red-400',
      valueColor: 'text-red-400',
      trend: ArrowDownRight,
    },
    {
      label: 'Saldo',
      value: summary?.balance || 0,
      icon: Wallet,
      iconBg: 'bg-accent-400/20',
      iconColor: 'text-accent-300',
      valueColor: summary && summary.balance >= 0 ? 'text-primary-400' : 'text-red-400',
      trend: summary && summary.balance >= 0 ? ArrowUpRight : ArrowDownRight,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card, index) => (
        <div
          key={card.label}
          className="stat-card group hover:border-dark-600 transition-all duration-300 animate-fade-in"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="flex items-center justify-between">
            <span className="stat-label">{card.label}</span>
            <div className={`p-2 rounded-lg ${card.iconBg}`}>
              <card.icon className={`w-4 h-4 ${card.iconColor}`} />
            </div>
          </div>
          <div className="flex items-end gap-2">
            <span className={`stat-value ${card.valueColor}`}>
              {formatCurrency(card.value)}
            </span>
            {summary && summary.transactionCount > 0 && (
              <card.trend className={`w-4 h-4 mb-1 ${card.valueColor} opacity-60`} />
            )}
          </div>
          {summary && (
            <p className="text-xs text-dark-500">
              {summary.transactionCount} transaksi
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
