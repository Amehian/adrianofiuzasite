'use client';

import { useAdminTheme } from '@/lib/admin-theme';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
}

export function AdminCard({ children, className = '' }: Props) {
  const { cls } = useAdminTheme();
  return (
    <div className={`rounded-xl ${cls.card} border ${cls.cardBorder} overflow-hidden ${className}`}>
      {children}
    </div>
  );
}
