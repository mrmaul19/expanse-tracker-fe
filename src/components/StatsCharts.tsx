'use client';

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatCurrency, formatMonth } from '@/lib/utils';
import type { Stats, CategoryStats, MonthlyStats } from '@/types';
import { CATEGORIES } from '@/types';

interface StatsChartsProps {
  stats: Stats | null;
  loading?: boolean;
}

export function StatsCharts({ stats, loading }: StatsChartsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <div className="h-4 w-40 shimmer rounded mb-4" />
          <div className="h-64 shimmer rounded" />
        </div>
        <div className="glass-card p-6">
          <div className="h-4 w-40 shimmer rounded mb-4" />
          <div className="h-64 shimmer rounded" />
        </div>
      </div>
    );
  }

  if (!stats || (stats.byCategory.length === 0 && stats.byMonth.length === 0)) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Category Pie Chart */}
      {stats.byCategory.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4">Pengeluaran per Kategori</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.byCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="total"
                  nameKey="category"
                  label={({ category, percentage }) =>
                    `${CATEGORIES[category as keyof typeof CATEGORIES]?.icon || ''} ${percentage.toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {stats.byCategory.map((entry) => (
                    <Cell
                      key={entry.category}
                      fill={CATEGORIES[entry.category]?.color || '#64748b'}
                      stroke="transparent"
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload as CategoryStats;
                      const cat = CATEGORIES[data.category];
                      return (
                        <div className="bg-dark-800 border border-dark-700 rounded-lg p-3 shadow-xl">
                          <p className="font-semibold flex items-center gap-2">
                            <span>{cat?.icon}</span>
                            {cat?.label}
                          </p>
                          <p className="text-primary-400 font-mono">
                            {formatCurrency(data.total)}
                          </p>
                          <p className="text-dark-400 text-sm">
                            {data.count} transaksi ({data.percentage.toFixed(1)}%)
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legend */}
          <div className="flex flex-wrap gap-3 mt-4 justify-center">
            {stats.byCategory.slice(0, 5).map((item) => {
              const cat = CATEGORIES[item.category];
              return (
                <div key={item.category} className="flex items-center gap-1.5 text-sm">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: cat?.color }}
                  />
                  <span className="text-dark-300">{cat?.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Monthly Bar Chart */}
      {stats.byMonth.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4">Tren Bulanan</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.byMonth} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis
                  dataKey="month"
                  tickFormatter={formatMonth}
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tickFormatter={(value) => `${(value / 1000000).toFixed(0)}jt`}
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload as MonthlyStats;
                      return (
                        <div className="bg-dark-800 border border-dark-700 rounded-lg p-3 shadow-xl">
                          <p className="font-semibold mb-2">{formatMonth(label)}</p>
                          <div className="space-y-1 text-sm">
                            <p className="text-primary-400">
                              Masuk: {formatCurrency(data.income)}
                            </p>
                            <p className="text-red-400">
                              Keluar: {formatCurrency(data.expense)}
                            </p>
                            <p className={data.balance >= 0 ? 'text-primary-300' : 'text-red-300'}>
                              Saldo: {formatCurrency(data.balance)}
                            </p>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} name="Pemasukan" />
                <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} name="Pengeluaran" />
                <Legend
                  wrapperStyle={{ paddingTop: '20px' }}
                  formatter={(value) => (
                    <span className="text-dark-300 text-sm">{value}</span>
                  )}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
