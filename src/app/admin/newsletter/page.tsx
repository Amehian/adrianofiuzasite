'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Trash2, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

export default function NewsletterPage() {
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const limit = 50;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(search && { search }),
      });
      const res = await fetch(`/api/admin/newsletter?${params}`);
      const data = await res.json();
      setSubscribers(data.subscribers || []);
      setTotal(data.total || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  async function handleDelete(id: string) {
    if (!confirm('Remover este inscrito?')) return;
    setDeleting(id);
    try {
      await fetch(`/api/admin/newsletter?id=${id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      console.error(e);
    } finally {
      setDeleting(null);
    }
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <div>
        <h2 className="text-2xl font-bold text-white font-[family-name:var(--font-anton)] tracking-wide">NEWSLETTER</h2>
        <p className="text-gray-400 text-sm">{total} inscritos no total</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <Input
          placeholder="Buscar por e-mail..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="pl-9 bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
        />
      </div>

      <div className="rounded-xl bg-[#111] border border-[#ff8608]/10 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-[#ff8608]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left p-3 font-medium text-gray-400">E-mail</th>
                  <th className="text-left p-3 font-medium text-gray-400">Data de Inscrição</th>
                  <th className="text-right p-3 font-medium text-gray-400">Ações</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((s) => (
                  <tr key={s.id} className="border-b border-gray-800/50 last:border-0 hover:bg-white/5 transition-colors">
                    <td className="p-3 text-white">{s.email}</td>
                    <td className="p-3 text-gray-500">
                      {new Date(s.createdAt).toLocaleDateString('pt-BR')}{' '}
                      {new Date(s.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-8 w-8"
                        onClick={() => handleDelete(s.id)}
                        disabled={deleting === s.id}
                      >
                        {deleting === s.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </Button>
                    </td>
                  </tr>
                ))}
                {subscribers.length === 0 && (
                  <tr><td colSpan={3} className="p-8 text-center text-gray-500">Nenhum inscrito encontrado</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} className="border-gray-700 bg-white/5 text-gray-400 hover:bg-white/10">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-gray-400">Página {page} de {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="border-gray-700 bg-white/5 text-gray-400 hover:bg-white/10">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
