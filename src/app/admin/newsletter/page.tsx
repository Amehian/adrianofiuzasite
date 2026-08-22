'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Trash2, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminSearchBar } from '@/components/admin/AdminSearchBar';
import { AdminCard } from '@/components/admin/AdminCard';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';

interface Subscriber {
  id: string;
  email: string;
  createdAt: string;
}

export default function NewsletterPage() {
  const { cls } = useAdminTheme();
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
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
    } catch {
      toast.error('Erro ao carregar inscritos');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  function confirmDelete(id: string) {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  }

  async function handleDelete() {
    if (!deletingId) return;
    setDeleting(deletingId);
    try {
      const res = await fetch(`/api/admin/newsletter?id=${deletingId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Inscrito removido!');
        load();
      } else {
        toast.error('Erro ao remover inscrito');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setDeleting(null);
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="📬"
        title="NEWSLETTER"
        subtitle={`${total} inscritos no total`}
      />

      <div className="max-w-md">
        <AdminSearchBar
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
          placeholder="Buscar por e-mail..."
        />
      </div>

      <AdminCard>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-[#ff8608]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={`border-b ${cls.border}`}>
                  <th className={`text-left p-3 font-medium ${cls.textSecondary}`}>E-mail</th>
                  <th className={`text-left p-3 font-medium ${cls.textSecondary}`}>Data de Inscrição</th>
                  <th className={`text-right p-3 font-medium ${cls.textSecondary}`}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((s) => (
                  <tr key={s.id} className={`border-b ${cls.border} last:border-0 ${cls.hover} transition-colors`}>
                    <td className={`p-3 ${cls.text}`}>{s.email}</td>
                    <td className={`p-3 ${cls.textMuted}`}>
                      {new Date(s.createdAt).toLocaleDateString('pt-BR')}{' '}
                      {new Date(s.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        onClick={() => confirmDelete(s.id)}
                        disabled={deleting === s.id}
                      >
                        {deleting === s.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </Button>
                    </td>
                  </tr>
                ))}
                {subscribers.length === 0 && (
                  <tr><td colSpan={3} className={`p-8 text-center ${cls.emptyText}`}>Nenhum inscrito encontrado</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} className={cls.btnOutline}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className={`text-sm ${cls.textSecondary}`}>Página {page} de {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className={cls.btnOutline}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} ${cls.text} max-w-sm`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>Confirmar exclusão</DialogTitle>
            <DialogDescription className={cls.textMuted}>
              Tem certeza que deseja remover este inscrito? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className={cls.btnOutline}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={!!deleting} className="bg-red-600 hover:bg-red-700 text-white">
              {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}Remover
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
