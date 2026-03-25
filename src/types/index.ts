// Re-export auth types
export * from './auth';

// Transaction Types - synced with backend
export type TransactionType = 'income' | 'expense';

export type Category =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'bills'
  | 'entertainment'
  | 'health'
  | 'salary'
  | 'freelance'
  | 'investment'
  | 'other';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  note?: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionDto {
  type: TransactionType;
  amount: number;
  category: Category;
  note?: string;
  date: string;
}

export interface UpdateTransactionDto {
  type?: TransactionType;
  amount?: number;
  category?: Category;
  note?: string;
  date?: string;
}

export interface TransactionFilter {
  startDate?: string;
  endDate?: string;
  category?: Category;
  type?: TransactionType;
  page?: number;
  limit?: number;
  sortBy?: 'date' | 'amount' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface Summary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
  period?: {
    startDate: string;
    endDate: string;
  };
}

export interface CategoryStats {
  category: Category;
  total: number;
  count: number;
  percentage: number;
}

export interface MonthlyStats {
  month: string;
  income: number;
  expense: number;
  balance: number;
  transactionCount: number;
}

export interface Stats {
  byCategory: CategoryStats[];
  byMonth: MonthlyStats[];
  topExpenseCategories: CategoryStats[];
  averageExpense: number;
  averageIncome: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Category metadata
export interface CategoryMeta {
  label: string;
  icon: string;
  color: string;
}

export const CATEGORIES: Record<Category, CategoryMeta> = {
  food: { label: 'Makanan', icon: '🍔', color: '#FF6B6B' },
  transport: { label: 'Transportasi', icon: '🚗', color: '#4ECDC4' },
  shopping: { label: 'Belanja', icon: '🛒', color: '#45B7D1' },
  bills: { label: 'Tagihan', icon: '📄', color: '#96CEB4' },
  entertainment: { label: 'Hiburan', icon: '🎮', color: '#DDA0DD' },
  health: { label: 'Kesehatan', icon: '💊', color: '#98D8C8' },
  salary: { label: 'Gaji', icon: '💰', color: '#7CB342' },
  freelance: { label: 'Freelance', icon: '💼', color: '#FFB74D' },
  investment: { label: 'Investasi', icon: '📈', color: '#64B5F6' },
  other: { label: 'Lainnya', icon: '📌', color: '#90A4AE' },
};

// Helper to get expense categories only
export const EXPENSE_CATEGORIES: Category[] = [
  'food',
  'transport',
  'shopping',
  'bills',
  'entertainment',
  'health',
  'other',
];

// Helper to get income categories only
export const INCOME_CATEGORIES: Category[] = [
  'salary',
  'freelance',
  'investment',
  'other',
];
