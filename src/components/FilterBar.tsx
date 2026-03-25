'use client';

import { useState } from 'react';
import { Filter, X, ChevronDown } from 'lucide-react';
import { cn, getFirstDayOfMonth, getCurrentDate } from '@/lib/utils';
import type { TransactionFilter, Category, TransactionType } from '@/types';
import { CATEGORIES } from '@/types';

interface FilterBarProps {
  filter: TransactionFilter;
  onFilterChange: (filter: TransactionFilter) => void;
}

export function FilterBar({ filter, onFilterChange }: FilterBarProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const hasActiveFilters =
    filter.startDate || filter.endDate || filter.category || filter.type;

  const clearFilters = () => {
    onFilterChange({
      page: 1,
      limit: filter.limit,
      sortBy: filter.sortBy,
      sortOrder: filter.sortOrder,
    });
  };

  const presetFilters = [
    {
      label: 'Bulan Ini',
      onClick: () =>
        onFilterChange({
          ...filter,
          startDate: getFirstDayOfMonth(),
          endDate: getCurrentDate(),
          page: 1,
        }),
    },
    {
      label: 'Pemasukan',
      onClick: () =>
        onFilterChange({ ...filter, type: 'income', page: 1 }),
      active: filter.type === 'income',
    },
    {
      label: 'Pengeluaran',
      onClick: () =>
        onFilterChange({ ...filter, type: 'expense', page: 1 }),
      active: filter.type === 'expense',
    },
  ];

  return (
    <div className="space-y-3">
      {/* Quick Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={cn(
            'btn-secondary text-sm gap-1.5',
            isExpanded && 'bg-dark-700'
          )}
        >
          <Filter className="w-4 h-4" />
          Filter
          <ChevronDown
            className={cn(
              'w-4 h-4 transition-transform',
              isExpanded && 'rotate-180'
            )}
          />
        </button>

        {presetFilters.map((preset) => (
          <button
            key={preset.label}
            onClick={preset.onClick}
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
              preset.active
                ? 'bg-primary-500/20 text-primary-400 border border-primary-500/50'
                : 'bg-dark-800 text-dark-300 hover:bg-dark-700 border border-transparent'
            )}
          >
            {preset.label}
          </button>
        ))}

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 flex items-center gap-1"
          >
            <X className="w-3 h-3" />
            Reset
          </button>
        )}
      </div>

      {/* Expanded Filters */}
      {isExpanded && (
        <div className="glass-card p-4 animate-slide-down">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Date Range */}
            <div>
              <label className="block text-xs font-medium text-dark-400 mb-1.5">
                Dari Tanggal
              </label>
              <input
                type="date"
                value={filter.startDate || ''}
                onChange={(e) =>
                  onFilterChange({ ...filter, startDate: e.target.value, page: 1 })
                }
                className="input text-sm py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-dark-400 mb-1.5">
                Sampai Tanggal
              </label>
              <input
                type="date"
                value={filter.endDate || ''}
                onChange={(e) =>
                  onFilterChange({ ...filter, endDate: e.target.value, page: 1 })
                }
                className="input text-sm py-2"
                max={getCurrentDate()}
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-medium text-dark-400 mb-1.5">
                Kategori
              </label>
              <select
                value={filter.category || ''}
                onChange={(e) =>
                  onFilterChange({
                    ...filter,
                    category: (e.target.value as Category) || undefined,
                    page: 1,
                  })
                }
                className="input text-sm py-2"
              >
                <option value="">Semua Kategori</option>
                {Object.entries(CATEGORIES).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.icon} {meta.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Type */}
            <div>
              <label className="block text-xs font-medium text-dark-400 mb-1.5">
                Tipe
              </label>
              <select
                value={filter.type || ''}
                onChange={(e) =>
                  onFilterChange({
                    ...filter,
                    type: (e.target.value as TransactionType) || undefined,
                    page: 1,
                  })
                }
                className="input text-sm py-2"
              >
                <option value="">Semua Tipe</option>
                <option value="income">Pemasukan</option>
                <option value="expense">Pengeluaran</option>
              </select>
            </div>
          </div>

          {/* Sort Options */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-dark-700">
            <span className="text-xs font-medium text-dark-400">Urutkan:</span>
            <div className="flex gap-2">
              {[
                { value: 'date', label: 'Tanggal' },
                { value: 'amount', label: 'Jumlah' },
                { value: 'createdAt', label: 'Ditambahkan' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() =>
                    onFilterChange({
                      ...filter,
                      sortBy: opt.value as TransactionFilter['sortBy'],
                    })
                  }
                  className={cn(
                    'px-2.5 py-1 rounded text-xs font-medium transition-all',
                    filter.sortBy === opt.value
                      ? 'bg-primary-500/20 text-primary-400'
                      : 'text-dark-400 hover:text-dark-200'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              onClick={() =>
                onFilterChange({
                  ...filter,
                  sortOrder: filter.sortOrder === 'asc' ? 'desc' : 'asc',
                })
              }
              className="px-2.5 py-1 rounded text-xs font-medium text-dark-400 hover:text-dark-200"
            >
              {filter.sortOrder === 'asc' ? '↑ Ascending' : '↓ Descending'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
