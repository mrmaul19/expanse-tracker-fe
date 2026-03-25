'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import type { User, AuthState, LoginDto, RegisterDto } from '@/types';
import {
  login as apiLogin,
  register as apiRegister,
  logout as apiLogout,
  verifyToken,
  getStoredToken,
  getStoredUser,
} from '@/lib/api';

interface AuthContextType extends AuthState {
  login: (dto: LoginDto) => Promise<{ success: boolean; message?: string }>;
  register: (dto: RegisterDto) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Check auth on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = getStoredToken();
      const user = getStoredUser();

      if (!token || !user) {
        setState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
        return;
      }

      // Verify token with server
      const response = await verifyToken();
      
      if (response.success && response.data?.valid) {
        setState({
          user: response.data.user || user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        // Token invalid, clear auth
        apiLogout();
        setState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    };

    checkAuth();
  }, []);

  const login = useCallback(async (dto: LoginDto) => {
    setState((prev) => ({ ...prev, isLoading: true }));

    const response = await apiLogin(dto);

    if (response.success && response.data) {
      setState({
        user: response.data.user,
        token: response.data.token,
        isAuthenticated: true,
        isLoading: false,
      });
      return { success: true };
    }

    setState((prev) => ({ ...prev, isLoading: false }));
    return { success: false, message: response.message || 'Login gagal' };
  }, []);

  const register = useCallback(async (dto: RegisterDto) => {
    setState((prev) => ({ ...prev, isLoading: true }));

    const response = await apiRegister(dto);

    if (response.success && response.data) {
      setState({
        user: response.data.user,
        token: response.data.token,
        isAuthenticated: true,
        isLoading: false,
      });
      return { success: true };
    }

    setState((prev) => ({ ...prev, isLoading: false }));
    return { success: false, message: response.message || 'Registrasi gagal' };
  }, []);

  const logout = useCallback(() => {
    apiLogout();
    setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  const refreshUser = useCallback(async () => {
    const response = await verifyToken();
    if (response.success && response.data?.user) {
      setState((prev) => ({
        ...prev,
        user: response.data!.user as User,
      }));
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
