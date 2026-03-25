import type {
  Transaction,
  CreateTransactionDto,
  UpdateTransactionDto,
  TransactionFilter,
  Summary,
  Stats,
  ApiResponse,
  AuthResponse,
  LoginDto,
  RegisterDto,
  User,
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Token storage keys
const TOKEN_KEY = 'expense_tracker_token';
const USER_KEY = 'expense_tracker_user';

// ============= Token Management =============

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  const userStr = localStorage.getItem(USER_KEY);
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

export function setAuthData(token: string, user: User): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthData(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// ============= API Fetch Wrapper =============

/**
 * Generic fetch wrapper with error handling and auth
 */
async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit & { skipAuth?: boolean }
): Promise<ApiResponse<T>> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add auth token if available and not skipped
    if (!options?.skipAuth) {
      const token = getStoredToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...options?.headers,
      },
    });

    const data = await response.json();

    // Handle 401 Unauthorized - clear auth data
    if (response.status === 401) {
      clearAuthData();
      return {
        success: false,
        error: 'Unauthorized',
        message: data.message || 'Sesi telah berakhir. Silakan login ulang.',
      };
    }

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Request failed',
        message: data.message,
      };
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    return {
      success: false,
      error: 'Network Error',
      message: 'Gagal terhubung ke server. Pastikan API sudah berjalan.',
    };
  }
}

/**
 * Build query string from filter object
 */
function buildQueryString(filter: TransactionFilter): string {
  const params = new URLSearchParams();
  
  Object.entries(filter).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, String(value));
    }
  });

  const queryString = params.toString();
  return queryString ? `?${queryString}` : '';
}

// ============= Auth API =============

export async function register(dto: RegisterDto): Promise<ApiResponse<AuthResponse>> {
  const response = await fetchApi<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(dto),
    skipAuth: true,
  });

  // Store auth data on successful registration
  if (response.success && response.data) {
    setAuthData(response.data.token, response.data.user);
  }

  return response;
}

export async function login(dto: LoginDto): Promise<ApiResponse<AuthResponse>> {
  const response = await fetchApi<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(dto),
    skipAuth: true,
  });

  // Store auth data on successful login
  if (response.success && response.data) {
    setAuthData(response.data.token, response.data.user);
  }

  return response;
}

export async function logout(): Promise<void> {
  clearAuthData();
}

export async function verifyToken(): Promise<ApiResponse<{ valid: boolean; user: User | null }>> {
  const token = getStoredToken();
  if (!token) {
    return {
      success: false,
      error: 'No token',
      message: 'Token tidak ditemukan',
    };
  }

  return fetchApi<{ valid: boolean; user: User | null }>('/auth/verify', {
    method: 'POST',
  });
}

export async function getProfile(): Promise<ApiResponse<User>> {
  return fetchApi<User>('/auth/me');
}

export async function updateProfile(data: { displayName?: string; password?: string }): Promise<ApiResponse<User>> {
  return fetchApi<User>('/auth/me', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// ============= Transaction API =============

export async function createTransaction(
  dto: CreateTransactionDto
): Promise<ApiResponse<Transaction>> {
  return fetchApi<Transaction>('/transactions', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export async function getTransactions(
  filter: TransactionFilter = {}
): Promise<ApiResponse<Transaction[]>> {
  const queryString = buildQueryString(filter);
  return fetchApi<Transaction[]>(`/transactions${queryString}`);
}

export async function getTransaction(id: string): Promise<ApiResponse<Transaction>> {
  return fetchApi<Transaction>(`/transactions/${id}`);
}

export async function updateTransaction(
  id: string,
  dto: UpdateTransactionDto
): Promise<ApiResponse<Transaction>> {
  return fetchApi<Transaction>(`/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dto),
  });
}

export async function deleteTransaction(id: string): Promise<ApiResponse<null>> {
  return fetchApi<null>(`/transactions/${id}`, {
    method: 'DELETE',
  });
}

// ============= Summary & Stats API =============

export async function getSummary(
  startDate?: string,
  endDate?: string
): Promise<ApiResponse<Summary>> {
  const params = new URLSearchParams();
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  
  const queryString = params.toString();
  return fetchApi<Summary>(`/summary${queryString ? `?${queryString}` : ''}`);
}

export async function getStats(
  options: { startDate?: string; endDate?: string; year?: number } = {}
): Promise<ApiResponse<Stats>> {
  const params = new URLSearchParams();
  if (options.startDate) params.append('startDate', options.startDate);
  if (options.endDate) params.append('endDate', options.endDate);
  if (options.year) params.append('year', String(options.year));
  
  const queryString = params.toString();
  return fetchApi<Stats>(`/stats${queryString ? `?${queryString}` : ''}`);
}

// ============= Health Check =============

export async function healthCheck(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}
