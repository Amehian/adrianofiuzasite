'use client';

import { useAdminTheme } from '@/lib/admin-theme';
import type { ReactNode } from 'react';

interface Props {
  emoji: string;
  title: string;
  subtitle: string;
  action?: ReactNode;
}

export function AdminPageHeader({ emoji, title, subtitle, action }: Props) {
  const { cls } = useAdminTheme();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="text-3xl" role="img" aria-label={title}>
          {emoji}
        </span>
        <div>
          <h2
            className={`text-2xl font-bold tracking-wide font-[family-name:var(--font-anton)] ${cls.headerTitle}`}
          >
            {title}
          </h2>
          <p className={`text-sm ${cls.headerSub}`}>{subtitle}</p>
        </div>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}
