'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminSearchBar } from '@/components/admin/AdminSearchBar';
import { AdminCard } from '@/components/admin/AdminCard';

interface NewsItem {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  date: string;
  order: number;
  isActive: boolean;
}

const emptyItem: Omit<NewsItem, 'id'> = {
  title: '',
  content: '',
  imageUrl: '',
  date: '',
  order: 0,
  isActive: true,
};

export default function NoticiasPage() {
  const { cls } = useAdminTheme();
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null);
  const [form, setForm] = useState<Omit<NewsItem, 'id'>>(emptyItem);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/news');
      const data = await res.json();
      setItems(data.news || []);
    } catch {
      toast.error('Erro ao carregar notícias');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openNew() {
    setEditingItem(null);
    setForm(emptyItem);
    setDialogOpen(true);
  }

  function openEdit(item: NewsItem) {
    setEditingItem(item);
    setForm({
      title: item.title,
      content: item.content,
      imageUrl: item.imageUrl,
      date: item.date,
      order: item.order,
      isActive: item.isActive,
    });
    setDialogOpen(true);
  }

  function confirmDelete(id: string) {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const url = editingItem
        ? `/api/admin/news?id=${editingItem.id}`
        : '/api/admin/news';
      const method = editingItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success(editingItem ? 'Notícia atualizada!' : 'Notícia criada!');
        setDialogOpen(false);
        load();
      } else {
        toast.error('Erro ao salvar notícia');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deletingId) return;
    setDeleting(deletingId);
    try {
      const res = await fetch(`/api/admin/news?id=${deletingId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Notícia removida!');
        load();
      } else {
        toast.error('Erro ao remover notícia');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setDeleting(null);
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  }

  async function toggleActive(item: NewsItem) {
    try {
      const res = await fetch(`/api/admin/news?id=${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, isActive: !item.isActive }),
      });
      if (res.ok) {
        load();
      } else {
        toast.error('Erro ao alterar status');
      }
    } catch {
      toast.error('Erro de conexão');
    }
  }

  const filtered = items.filter((n) =>
    n.title.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="📰"
        title="NOTÍCIAS"
        subtitle="Gerencie as notícias da campanha"
        action={
          <Button
            size="sm"
            onClick={openNew}
            className="bg-[#ff8608] hover:bg-[#e67600] text-white"
          >
            <Plus className="w-4 h-4 mr-1" /> Nova Notícia
          </Button>
        }
      />

      {/* Search */}
      <AdminSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Buscar por título..."
      />

      {/* List */}
      {filtered.length === 0 ? (
        <p className={`text-center ${cls.emptyText} py-12`}>Nenhum item ainda</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <AdminCard key={item.id} className={!item.isActive ? 'opacity-50' : ''}>
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-36 object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className={`text-sm font-semibold ${cls.text} truncate`}>
                      {item.title || 'Sem título'}
                    </h3>
                    {item.date && (
                      <p className="text-xs text-[#ff8608] mt-0.5">{item.date}</p>
                    )}
                    {item.content && (
                      <p className={`text-xs ${cls.textMuted} mt-1 line-clamp-2`}>
                        {item.content}
                      </p>
                    )}
                    <p className={`text-xs ${cls.textSecondary} mt-1`}>Ordem: {item.order}</p>
                  </div>
                  <Switch
                    checked={item.isActive}
                    onCheckedChange={() => toggleActive(item)}
                  />
                </div>
                <div className="flex justify-end gap-1 mt-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`h-8 w-8 ${cls.textMuted} hover:${cls.text} ${cls.hover}`}
                    onClick={() => openEdit(item)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    onClick={() => confirmDelete(item.id)}
                    disabled={deleting === item.id}
                  >
                    {deleting === item.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      {/* Edit/Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className={`${cls.dialogBg} ${cls.dialogBorder} ${cls.text} max-w-lg`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>
              {editingItem ? 'Editar Notícia' : 'Nova Notícia'}
            </DialogTitle>
            <DialogDescription className={cls.textMuted}>
              {editingItem ? 'Altere os dados da notícia abaixo.' : 'Preencha os dados da nova notícia.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>Título</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Título da notícia"
                className={cls.input}
              />
            </div>
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>Conteúdo</Label>
              <Textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={5}
                placeholder="Conteúdo da notícia..."
                className={cls.input}
              />
            </div>
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>URL da Imagem</Label>
              <Input
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://exemplo.com/imagem.jpg"
                className={cls.input}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className={`text-sm font-medium ${cls.label}`}>Data</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className={cls.input}
                />
              </div>
              <div className="space-y-1">
                <Label className={`text-sm font-medium ${cls.label}`}>Ordem</Label>
                <Input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                  placeholder="0"
                  className={cls.input}
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.isActive}
                onCheckedChange={(checked) => setForm({ ...form, isActive: checked })}
              />
              <Label className={`text-sm ${cls.label}`}>Ativo</Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className={cls.btnOutline}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#ff8608] hover:bg-[#e67600] text-white"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {editingItem ? 'Atualizar' : 'Criar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className={`${cls.dialogBg} ${cls.dialogBorder} ${cls.text} max-w-sm`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>Confirmar exclusão</DialogTitle>
            <DialogDescription className={cls.textMuted}>
              Tem certeza que deseja remover esta notícia? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              className={cls.btnOutline}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={!!deleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Remover
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
