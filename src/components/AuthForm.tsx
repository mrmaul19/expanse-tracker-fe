'use client';

import { useState } from 'react';
import { Eye, EyeOff, User, Lock, UserPlus, LogIn } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';

type AuthMode = 'login' | 'register';

export function AuthForm() {
  const { login, register, isLoading } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Form fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!username.trim()) {
      setError('Username harus diisi');
      return;
    }
    if (!password) {
      setError('Password harus diisi');
      return;
    }
    if (mode === 'register' && password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    let result;
    if (mode === 'login') {
      result = await login({ username: username.trim(), password });
    } else {
      result = await register({
        username: username.trim(),
        password,
        displayName: displayName.trim() || undefined,
      });
    }

    if (!result.success) {
      setError(result.message || 'Terjadi kesalahan');
    }
  };

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setError('');
    setPassword('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-500/20 mb-4">
            <svg
              className="w-8 h-8 text-primary-400"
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
          </div>
          <h1 className="text-3xl font-bold font-display gradient-text">
            Expense Tracker
          </h1>
          <p className="text-dark-400 mt-2">
            {mode === 'login'
              ? 'Masuk ke akun Anda'
              : 'Buat akun baru untuk memulai'}
          </p>
        </div>

        {/* Form Card */}
        <div className="glass-card p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="input pl-12"
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </div>

            {/* Display Name (Register only) */}
            {mode === 'register' && (
              <div className="animate-slide-down">
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Nama Tampilan{' '}
                  <span className="text-dark-500">(opsional)</span>
                </label>
                <div className="relative">
                  <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Nama yang ditampilkan"
                    className="input pl-12"
                  />
                </div>
              </div>
            )}

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === 'register' ? 'Minimal 6 karakter' : 'Masukkan password'
                  }
                  className="input pl-12 pr-12"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-500 hover:text-dark-300 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-sm text-red-400 animate-slide-down">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3 text-base"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  {mode === 'login' ? 'Masuk...' : 'Mendaftar...'}
                </span>
              ) : (
                <span className="flex items-center gap-2 justify-center">
                  {mode === 'login' ? (
                    <>
                      <LogIn className="w-5 h-5" />
                      Masuk
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" />
                      Daftar
                    </>
                  )}
                </span>
              )}
            </button>
          </form>

          {/* Switch Mode */}
          <div className="mt-6 pt-6 border-t border-dark-700 text-center">
            <p className="text-dark-400">
              {mode === 'login' ? (
                <>
                  Belum punya akun?{' '}
                  <button
                    onClick={switchMode}
                    className="text-primary-400 hover:text-primary-300 font-semibold transition-colors"
                  >
                    Daftar sekarang
                  </button>
                </>
              ) : (
                <>
                  Sudah punya akun?{' '}
                  <button
                    onClick={switchMode}
                    className="text-primary-400 hover:text-primary-300 font-semibold transition-colors"
                  >
                    Masuk
                  </button>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-dark-600 text-sm mt-6">
          © 2026 Expense Tracker by QuartzTech
        </p>
      </div>
    </div>
  );
}
