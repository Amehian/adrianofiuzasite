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

interface TrajectoryItem {
  id: string;
  year: string;
  title: string;
  description: string;
  imageUrl: string;
  order: number;
  isActive: boolean;
}

const emptyItem: Omit<TrajectoryItem, 'id'> = {
  year: '',
  title: '',
  description: '',
  imageUrl: '',
  order: 0,
  isActive: true,
};

export default function TrajetoriaPage() {
  const { cls } = useAdminTheme();
  const [items, setItems] = useState<TrajectoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<TrajectoryItem | null>(null);
  const [form, setForm] = useState<Omit<TrajectoryItem, 'id'>>(emptyItem);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/trajectory');
      const data = await res.json();
      setItems(data.trajectory || []);
    } catch {
      toast.error('Erro ao carregar trajetória');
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

  function openEdit(item: TrajectoryItem) {
    setEditingItem(item);
    setForm({
      year: item.year,
      title: item.title,
      description: item.description,
      imageUrl: item.imageUrl,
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
        ? `/api/admin/trajectory?id=${editingItem.id}`
        : '/api/admin/trajectory';
      const method = editingItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success(editingItem ? 'Item atualizado!' : 'Item adicionado!');
        setDialogOpen(false);
        load();
      } else {
        toast.error('Erro ao salvar item');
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
      const res = await fetch(`/api/admin/trajectory?id=${deletingId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Item removido!');
        load();
      } else {
        toast.error('Erro ao remover item');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setDeleting(null);
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  }

  async function toggleActive(item: TrajectoryItem) {
    try {
      const res = await fetch(`/api/admin/trajectory?id=${item.id}`, {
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

  const filtered = items.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.year.includes(search)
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
        emoji="🛤️"
        title="TRAJETÓRIA"
        subtitle="Gerencie a linha do tempo da trajetória"
        action={
          <Button
            size="sm"
            onClick={openNew}
            className="bg-[#ff8608] hover:bg-[#e67600] text-white"
          >
            <Plus className="w-4 h-4 mr-1" /> Novo Item
          </Button>
        }
      />

      {/* Search */}
      <AdminSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Buscar por título ou ano..."
      />

      {/* Timeline List */}
      {filtered.length === 0 ? (
        <p className={`text-center ${cls.emptyText} py-12`}>Nenhum item ainda</p>
      ) : (
        <div className="relative space-y-0">
          {/* Timeline line */}
          <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-[#ff8608]/20" />

          {filtered.map((item) => (
            <div key={item.id} className="relative flex gap-4 group">
              {/* Timeline dot */}
              <div className="relative z-10 mt-4 flex-shrink-0">
                <div className={`w-[10px] h-[10px] rounded-full bg-[#ff8608] border-2 ${cls.card}`} />
              </div>

              {/* Card */}
              <AdminCard className={`flex-1 mb-4 ${!item.isActive ? 'opacity-50' : ''}`}>
                <div className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {item.year && (
                          <span className="text-xs font-bold text-[#ff8608] bg-[#ff8608]/10 px-2 py-0.5 rounded">
                            {item.year}
                          </span>
                        )}
                        <span className={`text-xs ${cls.textSecondary}`}>Ordem: {item.order}</span>
                      </div>
                      <h3 className={`text-sm font-semibold ${cls.text} mt-1`}>
                        {item.title || 'Sem título'}
                      </h3>
                      {item.description && (
                        <p className={`text-xs ${cls.textMuted} mt-1 line-clamp-2`}>
                          {item.description}
                        </p>
                      )}
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-20 h-14 object-cover rounded mt-2"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Switch
                        checked={item.isActive}
                        onCheckedChange={() => toggleActive(item)}
                      />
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
                </div>
              </AdminCard>
            </div>
          ))}
        </div>
      )}

      {/* Edit/Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className={`${cls.dialogBg} ${cls.dialogBorder} ${cls.text} max-w-lg`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>
              {editingItem ? 'Editar Item' : 'Novo Item da Trajetória'}
            </DialogTitle>
            <DialogDescription className={cls.textMuted}>
              {editingItem ? 'Altere os dados do item abaixo.' : 'Preencha os dados do novo item.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className={`text-sm font-medium ${cls.label}`}>Ano</Label>
                <Input
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  placeholder="Ex: 2020"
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
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>Título</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Título do marco"
                className={cls.input}
              />
            </div>
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>Descrição</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={4}
                placeholder="Descrição do marco..."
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
              Tem certeza que deseja remover este item da trajetória? Esta ação não pode ser desfeita.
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
