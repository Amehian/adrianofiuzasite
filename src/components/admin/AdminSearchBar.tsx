'use client';

import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useAdminTheme } from '@/lib/admin-theme';

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export function AdminSearchBar({ value, onChange, placeholder = 'Buscar...' }: Props) {
  const { cls } = useAdminTheme();
  return (
    <div className="relative">
      <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${cls.textMuted}`} />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`pl-9 ${cls.input}`}
      />
    </div>
  );
}
