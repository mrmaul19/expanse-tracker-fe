'use client';

import { useState } from 'react';
import { User, LogOut, Settings, ChevronDown } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';

export function UserMenu() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-dark-800/50 hover:bg-dark-800 border border-dark-700 transition-colors"
      >
        <div className="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center">
          <User className="w-4 h-4 text-primary-400" />
        </div>
        <div className="hidden sm:block text-left">
          <p className="text-sm font-medium text-dark-100 leading-none">
            {user.displayName || user.username}
          </p>
          <p className="text-xs text-dark-500">@{user.username}</p>
        </div>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-dark-400 transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 z-20 bg-dark-800 border border-dark-700 rounded-xl shadow-xl py-1 min-w-[180px] animate-scale-in">
            {/* User Info */}
            <div className="px-4 py-3 border-b border-dark-700">
              <p className="font-medium text-dark-100">
                {user.displayName || user.username}
              </p>
              <p className="text-sm text-dark-500">@{user.username}</p>
            </div>

            {/* Menu Items */}
            <div className="py-1">
              <button
                onClick={() => {
                  setIsOpen(false);
                  // TODO: Open settings modal
                }}
                className="w-full px-4 py-2 text-left text-sm text-dark-200 hover:bg-dark-700 flex items-center gap-2"
              >
                <Settings className="w-4 h-4" />
                Pengaturan
              </button>
              <button
                onClick={() => {
                  setIsOpen(false);
                  logout();
                }}
                className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-dark-700 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Keluar
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
