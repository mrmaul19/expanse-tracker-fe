'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, RefreshCw, Wallet, TrendingUp, BarChart3 } from 'lucide-react';
import {
  SummaryCards,
  TransactionList,
  TransactionForm,
  FilterBar,
  StatsCharts,
  Pagination,
  DeleteConfirmModal,
  AuthForm,
  UserMenu,
} from '@/components';
import {
  getTransactions,
  getSummary,
  getStats,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  healthCheck,
} from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type {
  Transaction,
  TransactionFilter,
  Summary,
  Stats,
  CreateTransactionDto,
} from '@/types';
import { cn } from '@/lib/utils';

type TabType = 'transactions' | 'stats';

export default function HomePage() {
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();

  // State
  const [activeTab, setActiveTab] = useState<TabType>('transactions');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [filter, setFilter] = useState<TransactionFilter>({
    page: 1,
    limit: 10,
    sortBy: 'date',
    sortOrder: 'desc',
  });

  // UI State
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editTransaction, setEditTransaction] = useState<Transaction | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [apiConnected, setApiConnected] = useState(true);

  // Fetch transactions
  const fetchTransactions = useCallback(async () => {
    if (!isAuthenticated) return;
    
    const response = await getTransactions(filter);
    if (response.success && response.data) {
      setTransactions(response.data);
      if (response.pagination) {
        setPagination(response.pagination);
      }
    }
  }, [filter, isAuthenticated]);

  // Fetch summary
  const fetchSummary = useCallback(async () => {
    if (!isAuthenticated) return;
    
    const response = await getSummary(filter.startDate, filter.endDate);
    if (response.success && response.data) {
      setSummary(response.data);
    }
  }, [filter.startDate, filter.endDate, isAuthenticated]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    if (!isAuthenticated) return;
    
    const response = await getStats({
      startDate: filter.startDate,
      endDate: filter.endDate,
    });
    if (response.success && response.data) {
      setStats(response.data);
    }
  }, [filter.startDate, filter.endDate, isAuthenticated]);

  // Fetch all data
  const fetchAllData = useCallback(async (showLoader = true) => {
    if (!isAuthenticated) return;
    
    if (showLoader) setLoading(true);
    setRefreshing(true);
    
    try {
      // Check API connection first
      const connected = await healthCheck();
      setApiConnected(connected);
      
      if (connected) {
        await Promise.all([fetchTransactions(), fetchSummary(), fetchStats()]);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchTransactions, fetchSummary, fetchStats, isAuthenticated]);

  // Initial load when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchAllData();
    }
  }, [isAuthenticated, fetchAllData]);

  // Handle filter change
  const handleFilterChange = (newFilter: TransactionFilter) => {
    setFilter(newFilter);
  };

  // Refetch when filter changes
  useEffect(() => {
    if (isAuthenticated) {
      fetchTransactions();
    }
  }, [filter, fetchTransactions, isAuthenticated]);

  // Handle create/update transaction
  const handleSubmitTransaction = async (data: CreateTransactionDto) => {
    if (editTransaction) {
      const response = await updateTransaction(editTransaction.id, data);
      if (!response.success) {
        throw new Error(response.message || 'Gagal memperbarui transaksi');
      }
    } else {
      const response = await createTransaction(data);
      if (!response.success) {
        throw new Error(response.message || 'Gagal menambah transaksi');
      }
    }
    
    setEditTransaction(null);
    fetchAllData(false);
  };

  // Handle edit
  const handleEdit = (transaction: Transaction) => {
    setEditTransaction(transaction);
    setIsFormOpen(true);
  };

  // Handle delete
  const handleDelete = async () => {
    if (!deleteId) return;
    
    setDeleting(true);
    try {
      const response = await deleteTransaction(deleteId);
      if (response.success) {
        setDeleteId(null);
        fetchAllData(false);
      }
    } finally {
      setDeleting(false);
    }
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    setFilter((prev) => ({ ...prev, page }));
  };

  // Close form and reset edit state
  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditTransaction(null);
  };

  // Show loading screen during auth check
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-500/20 mb-4 animate-pulse">
            <Wallet className="w-8 h-8 text-primary-400" />
          </div>
          <p className="text-dark-400">Memuat...</p>
        </div>
      </div>
    );
  }

  // Show login form if not authenticated
  if (!isAuthenticated) {
    return <AuthForm />;
  }

  // Main dashboard
  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-dark-950/80 backdrop-blur-xl border-b border-dark-800">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary-500/20">
                <Wallet className="w-6 h-6 text-primary-400" />
              </div>
              <div>
                <h1 className="text-xl font-bold font-display gradient-text">
                  Expense Tracker
                </h1>
                <p className="text-xs text-dark-500">
                  Halo, {user?.displayName || user?.username}! 👋
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* API Status */}
              <div
                className={cn(
                  'hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium',
                  apiConnected
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'bg-red-500/20 text-red-400'
                )}
              >
                <div
                  className={cn(
                    'w-2 h-2 rounded-full',
                    apiConnected ? 'bg-primary-400' : 'bg-red-400'
                  )}
                />
                {apiConnected ? 'Connected' : 'Disconnected'}
              </div>

              {/* Refresh Button */}
              <button
                onClick={() => fetchAllData(false)}
                disabled={refreshing}
                className="btn-ghost p-2"
                title="Refresh data"
              >
                <RefreshCw
                  className={cn('w-5 h-5', refreshing && 'animate-spin')}
                />
              </button>

              {/* User Menu */}
              <UserMenu />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* API Error Banner */}
        {!apiConnected && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center gap-3 animate-fade-in">
            <div className="p-2 rounded-lg bg-red-500/20">
              <svg
                className="w-5 h-5 text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-red-400">Tidak dapat terhubung ke server</p>
              <p className="text-sm text-dark-400">
                Pastikan backend API sudah berjalan di port 3001
              </p>
            </div>
          </div>
        )}

        {/* Summary Cards */}
        <SummaryCards summary={summary} loading={loading} />

        {/* Tabs */}
        <div className="flex items-center gap-1 p-1 bg-dark-900/50 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('transactions')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === 'transactions'
                ? 'bg-dark-800 text-white shadow-lg'
                : 'text-dark-400 hover:text-dark-200'
            )}
          >
            <TrendingUp className="w-4 h-4" />
            Transaksi
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === 'stats'
                ? 'bg-dark-800 text-white shadow-lg'
                : 'text-dark-400 hover:text-dark-200'
            )}
          >
            <BarChart3 className="w-4 h-4" />
            Statistik
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'transactions' ? (
          <div className="space-y-4">
            {/* Filter Bar */}
            <FilterBar filter={filter} onFilterChange={handleFilterChange} />

            {/* Transaction List */}
            <TransactionList
              transactions={transactions}
              loading={loading}
              onEdit={handleEdit}
              onDelete={(id) => setDeleteId(id)}
            />

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                total={pagination.total}
                limit={pagination.limit}
                onPageChange={handlePageChange}
              />
            )}
          </div>
        ) : (
          <StatsCharts stats={stats} loading={loading} />
        )}
      </main>

      {/* FAB - Add Transaction */}
      <button
        onClick={() => setIsFormOpen(true)}
        className="fixed bottom-6 right-6 btn-primary p-4 rounded-2xl shadow-xl shadow-primary-600/30 hover:scale-105 active:scale-95 transition-transform"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Transaction Form Modal */}
      <TransactionForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmitTransaction}
        editTransaction={editTransaction}
      />

      {/* Delete Confirm Modal */}
      <DeleteConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
