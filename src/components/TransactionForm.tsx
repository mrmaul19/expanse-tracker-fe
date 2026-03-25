'use client';

import { useState, useEffect } from 'react';
import { X, TrendingUp, TrendingDown } from 'lucide-react';
import { cn, formatNumber, parseCurrencyInput, getCurrentDate } from '@/lib/utils';
import type { Transaction, CreateTransactionDto, Category, TransactionType } from '@/types';
import { CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/types';

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTransactionDto) => Promise<void>;
  editTransaction?: Transaction | null;
}

export function TransactionForm({
  isOpen,
  onClose,
  onSubmit,
  editTransaction,
}: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('food');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getCurrentDate());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Reset form when opening or when edit transaction changes
  useEffect(() => {
    if (isOpen) {
      if (editTransaction) {
        setType(editTransaction.type);
        setAmount(formatNumber(editTransaction.amount));
        setCategory(editTransaction.category);
        setNote(editTransaction.note || '');
        setDate(editTransaction.date);
      } else {
        setType('expense');
        setAmount('');
        setCategory('food');
        setNote('');
        setDate(getCurrentDate());
      }
      setError('');
    }
  }, [isOpen, editTransaction]);

  // Update category when type changes
  useEffect(() => {
    if (type === 'income' && EXPENSE_CATEGORIES.includes(category)) {
      setCategory('salary');
    } else if (type === 'expense' && INCOME_CATEGORIES.includes(category) && category !== 'other') {
      setCategory('food');
    }
  }, [type, category]);

  const handleAmountChange = (value: string) => {
    const numericValue = value.replace(/[^\d]/g, '');
    if (numericValue) {
      setAmount(formatNumber(parseInt(numericValue)));
    } else {
      setAmount('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const numericAmount = parseCurrencyInput(amount);
    if (numericAmount <= 0) {
      setError('Jumlah harus lebih dari 0');
      return;
    }

    if (!date) {
      setError('Tanggal harus diisi');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        type,
        amount: numericAmount,
        category,
        note: note.trim() || undefined,
        date,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const availableCategories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <>
      {/* Backdrop */}
      <div className="modal-backdrop animate-fade-in" onClick={onClose} />

      {/* Modal */}
      <div className="modal-content animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold font-display">
            {editTransaction ? 'Edit Transaksi' : 'Tambah Transaksi'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-dark-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Type Toggle */}
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">
              Tipe Transaksi
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType('expense')}
                className={cn(
                  'p-3 rounded-xl border-2 flex items-center justify-center gap-2 font-semibold transition-all',
                  type === 'expense'
                    ? 'border-red-500 bg-red-500/10 text-red-400'
                    : 'border-dark-700 text-dark-400 hover:border-dark-600'
                )}
              >
                <TrendingDown className="w-5 h-5" />
                Pengeluaran
              </button>
              <button
                type="button"
                onClick={() => setType('income')}
                className={cn(
                  'p-3 rounded-xl border-2 flex items-center justify-center gap-2 font-semibold transition-all',
                  type === 'income'
                    ? 'border-primary-500 bg-primary-500/10 text-primary-400'
                    : 'border-dark-700 text-dark-400 hover:border-dark-600'
                )}
              >
                <TrendingUp className="w-5 h-5" />
                Pemasukan
              </button>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">
              Jumlah
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-500 font-semibold">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                placeholder="0"
                className="input pl-12 text-lg font-mono font-semibold"
                autoFocus
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">
              Kategori
            </label>
            <div className="grid grid-cols-4 gap-2">
              {availableCategories.map((cat) => {
                const meta = CATEGORIES[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      'p-3 rounded-xl border-2 flex flex-col items-center gap-1 transition-all',
                      category === cat
                        ? 'border-primary-500 bg-primary-500/10'
                        : 'border-dark-700 hover:border-dark-600'
                    )}
                  >
                    <span className="text-xl">{meta.icon}</span>
                    <span className="text-xs text-dark-300 truncate w-full text-center">
                      {meta.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">
              Tanggal
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input"
              max={getCurrentDate()}
            />
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">
              Catatan <span className="text-dark-500">(opsional)</span>
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Tambahkan catatan..."
              className="input"
              maxLength={500}
            />
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm text-red-400 bg-red-500/10 px-4 py-2 rounded-lg">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={loading}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={loading}
            >
              {loading ? 'Menyimpan...' : editTransaction ? 'Simpan' : 'Tambah'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
