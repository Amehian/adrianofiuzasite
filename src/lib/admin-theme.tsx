'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

interface AdminThemeCtx {
  dark: boolean;
  toggle: () => void;
  cls: {
    bg: string;
    card: string;
    cardBorder: string;
    input: string;
    text: string;
    textMuted: string;
    textSecondary: string;
    label: string;
    hover: string;
    border: string;
    sep: string;
    dialogBg: string;
    dialogBorder: string;
    btnOutline: string;
    badge: string;
    badgeInactive: string;
    headerTitle: string;
    headerSub: string;
    emptyText: string;
  };
}

const AdminThemeContext = createContext<AdminThemeCtx | null>(null);

function getInitialDark(): boolean {
  if (typeof window === 'undefined') return true;
  const stored = localStorage.getItem('admin-dark-mode');
  if (stored !== null) return stored === 'true';
  return true;
}

export function AdminThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(getInitialDark);

  const toggle = useCallback(() => {
    setDark((prev) => {
      const next = !prev;
      localStorage.setItem('admin-dark-mode', String(next));
      return next;
    });
  }, []);

  const d = dark;
  const cls = {
    bg: d ? 'bg-[#0a0a0a]' : 'bg-gray-50',
    card: d ? 'bg-[#111]' : 'bg-white',
    cardBorder: d ? 'border-[#ff8608]/10' : 'border-gray-200',
    input: d
      ? 'bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]'
      : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-400 focus:border-[#ff8608]',
    text: d ? 'text-white' : 'text-gray-900',
    textMuted: d ? 'text-gray-500' : 'text-gray-400',
    textSecondary: d ? 'text-gray-400' : 'text-gray-500',
    label: d ? 'text-gray-300' : 'text-gray-700',
    hover: d ? 'hover:bg-white/5' : 'hover:bg-gray-100',
    border: d ? 'border-gray-800' : 'border-gray-200',
    sep: d ? 'bg-[#ff8608]/10' : 'bg-gray-200',
    dialogBg: d ? 'bg-[#1a1a1a]' : 'bg-white',
    dialogBorder: d ? 'border-gray-700' : 'border-gray-300',
    btnOutline: d
      ? 'border-gray-700 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white'
      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-900',
    badge: 'bg-[#ff8608]/15 text-[#ff8608] border-[#ff8608]/20',
    badgeInactive: d
      ? 'bg-gray-700 text-gray-400 border-gray-600'
      : 'bg-gray-200 text-gray-500 border-gray-300',
    headerTitle: d ? 'text-white' : 'text-gray-900',
    headerSub: d ? 'text-gray-400' : 'text-gray-500',
    emptyText: d ? 'text-gray-500' : 'text-gray-400',
  };

  return (
    <AdminThemeContext.Provider value={{ dark, toggle, cls }}>
      {children}
    </AdminThemeContext.Provider>
  );
}

export function useAdminTheme() {
  const ctx = useContext(AdminThemeContext);
  if (!ctx) throw new Error('useAdminTheme must be used inside AdminThemeProvider');
  return ctx;
}
