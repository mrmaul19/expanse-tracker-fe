'use client';

import { useState } from 'react';
import { Edit2, Trash2, MoreVertical, TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency, formatDate, formatRelativeTime, cn } from '@/lib/utils';
import type { Transaction } from '@/types';
import { CATEGORIES } from '@/types';

interface TransactionListProps {
  transactions: Transaction[];
  loading?: boolean;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
}

export function TransactionList({
  transactions,
  loading,
  onEdit,
  onDelete,
}: TransactionListProps) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="glass-card p-4 flex items-center gap-4">
            <div className="w-12 h-12 shimmer rounded-xl" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 shimmer rounded" />
              <div className="h-3 w-24 shimmer rounded" />
            </div>
            <div className="h-5 w-24 shimmer rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="glass-card p-12 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-dark-800 flex items-center justify-center">
          <Wallet className="w-8 h-8 text-dark-500" />
        </div>
        <h3 className="text-lg font-semibold text-dark-300 mb-2">
          Belum ada transaksi
        </h3>
        <p className="text-dark-500 text-sm">
          Mulai catat pengeluaran dan pemasukanmu
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((transaction, index) => {
        const category = CATEGORIES[transaction.category];
        const isIncome = transaction.type === 'income';

        return (
          <div
            key={transaction.id}
            className="glass-card p-4 flex items-center gap-4 group hover:border-dark-600 transition-all duration-200 animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* Category Icon */}
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
              style={{ backgroundColor: `${category.color}20` }}
            >
              {category.icon}
            </div>

            {/* Transaction Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-dark-100 truncate">
                  {transaction.note || category.label}
                </h4>
                <span
                  className={cn(
                    'badge shrink-0',
                    isIncome ? 'badge-income' : 'badge-expense'
                  )}
                >
                  {isIncome ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {isIncome ? 'Masuk' : 'Keluar'}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-dark-400">{category.label}</span>
                <span className="text-dark-600">•</span>
                <span className="text-sm text-dark-500" title={formatDate(transaction.date)}>
                  {formatRelativeTime(transaction.date)}
                </span>
              </div>
            </div>

            {/* Amount */}
            <div className="text-right shrink-0">
              <p
                className={cn(
                  'font-bold font-mono text-lg',
                  isIncome ? 'text-primary-400' : 'text-red-400'
                )}
              >
                {isIncome ? '+' : '-'}
                {formatCurrency(transaction.amount)}
              </p>
            </div>

            {/* Actions */}
            <div className="relative">
              <button
                onClick={() =>
                  setActiveMenu(activeMenu === transaction.id ? null : transaction.id)
                }
                className="p-2 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-dark-200 transition-colors opacity-0 group-hover:opacity-100"
              >
                <MoreVertical className="w-5 h-5" />
              </button>

              {activeMenu === transaction.id && (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setActiveMenu(null)}
                  />
                  {/* Menu */}
                  <div className="absolute right-0 top-full mt-1 z-20 bg-dark-800 border border-dark-700 rounded-xl shadow-xl py-1 min-w-[140px] animate-scale-in">
                    <button
                      onClick={() => {
                        onEdit(transaction);
                        setActiveMenu(null);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-dark-200 hover:bg-dark-700 flex items-center gap-2"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        onDelete(transaction.id);
                        setActiveMenu(null);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-dark-700 flex items-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Hapus
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Wallet icon component for empty state
function Wallet({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
    </svg>
  );
}
