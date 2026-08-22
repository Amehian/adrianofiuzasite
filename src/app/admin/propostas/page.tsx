'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2, X, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminSearchBar } from '@/components/admin/AdminSearchBar';
import { AdminCard } from '@/components/admin/AdminCard';

interface Proposal {
  id: string;
  icon: string;
  title: string;
  message: string;
  items: string[];
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const emptyForm = {
  icon: '',
  title: '',
  message: '',
  items: [''],
  order: 0,
  isActive: true,
};

export default function PropostasPage() {
  const { cls } = useAdminTheme();
  const [items, setItems] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<Proposal | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/proposals-db');
      const data = await res.json();
      const parsed = (data.proposals || []).map((p: any) => ({
        ...p,
        items: typeof p.items === 'string' ? JSON.parse(p.items) : (p.items || []),
      }));
      setItems(parsed);
    } catch {
      toast.error('Erro ao carregar propostas');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openNew() {
    setEditingItem(null);
    setForm({ ...emptyForm, order: items.length });
    setDialogOpen(true);
  }

  function openEdit(item: Proposal) {
    setEditingItem(item);
    setForm({
      icon: item.icon,
      title: item.title,
      message: item.message,
      items: [...item.items],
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
      const method = editingItem ? 'PUT' : 'POST';
      const url = editingItem
        ? `/api/admin/proposals-db?id=${editingItem.id}`
        : '/api/admin/proposals-db';
      const body = {
        icon: form.icon,
        title: form.title,
        message: form.message,
        items: JSON.stringify(form.items.filter((i) => i.trim() !== '')),
        order: form.order,
        isActive: form.isActive,
      };
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success(editingItem ? 'Proposta atualizada!' : 'Proposta criada!');
        setDialogOpen(false);
        load();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao salvar');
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
      const res = await fetch(`/api/admin/proposals-db?id=${deletingId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.success('Proposta removida!');
        load();
      } else {
        toast.error('Erro ao remover');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setDeleting(null);
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  }

  async function toggleActive(item: Proposal) {
    try {
      const res = await fetch(`/api/admin/proposals-db?id=${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      if (res.ok) load();
      else toast.error('Erro ao alterar status');
    } catch {
      toast.error('Erro de conexão');
    }
  }

  // Form helpers for items array
  function addItemField() {
    setForm((prev) => ({ ...prev, items: [...prev.items, ''] }));
  }

  function removeItemField(idx: number) {
    setForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }));
  }

  function updateItemField(idx: number, value: string) {
    setForm((prev) => {
      const updated = [...prev.items];
      updated[idx] = value;
      return { ...prev, items: updated };
    });
  }

  const filtered = search
    ? items.filter(
        (item) =>
          item.title.toLowerCase().includes(search.toLowerCase()) ||
          item.message.toLowerCase().includes(search.toLowerCase())
      )
    : items;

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
        emoji="📋"
        title="PROPOSTAS"
        subtitle="Gerencie as propostas políticas"
        action={
          <Button
            size="sm"
            onClick={openNew}
            className="bg-[#ff8608] hover:bg-[#e67600] text-white"
          >
            <Plus className="w-4 h-4 mr-1" /> Nova Proposta
          </Button>
        }
      />

      {/* Search */}
      <AdminSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Buscar por título ou mensagem..."
      />

      {/* List */}
      {filtered.length === 0 ? (
        <p className={`text-center ${cls.emptyText} py-12`}>
          {search ? 'Nenhum resultado encontrado' : 'Nenhuma proposta ainda'}
        </p>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => (
            <AdminCard
              key={item.id}
              className={!item.isActive ? 'opacity-50' : ''}
            >
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    {item.icon && (
                      <span className="text-lg" role="img">
                        {item.icon}
                      </span>
                    )}
                    <h3 className={`text-sm font-semibold ${cls.text} truncate`}>
                      {item.title || 'Sem título'}
                    </h3>
                    <Badge
                      variant="secondary"
                      className={`${cls.badge} text-[10px]`}
                    >
                      {item.items.length} {item.items.length === 1 ? 'item' : 'itens'}
                    </Badge>
                    {!item.isActive && (
                      <Badge
                        variant="secondary"
                        className={`${cls.badgeInactive} text-[10px]`}
                      >
                        Inativo
                      </Badge>
                    )}
                  </div>
                  {item.message && (
                    <p className={`text-xs ${cls.textMuted} line-clamp-1`}>{item.message}</p>
                  )}
                  <span className={`text-[10px] ${cls.textSecondary}`}>
                    Ordem: {item.order}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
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
            </AdminCard>
          ))}
        </div>
      )}

      {/* Edit/Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className={`${cls.dialogBg} ${cls.dialogBorder} ${cls.text} max-w-2xl max-h-[90vh] overflow-y-auto`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>
              {editingItem ? 'Editar Proposta' : 'Nova Proposta'}
            </DialogTitle>
            <DialogDescription className={cls.textMuted}>
              {editingItem
                ? 'Altere os dados da proposta abaixo.'
                : 'Preencha os dados da nova proposta.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-[80px_1fr] gap-4">
              <div className="space-y-1">
                <Label className={`text-sm font-medium ${cls.label}`}>
                  Ícone
                </Label>
                <Input
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  placeholder="🎓"
                  className={`${cls.input} text-center text-lg`}
                />
              </div>
              <div className="space-y-1">
                <Label className={`text-sm font-medium ${cls.label}`}>
                  Título
                </Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Título da proposta"
                  className={cls.input}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>
                Mensagem / Frase
              </Label>
              <Textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                rows={2}
                placeholder="Frase de destaque da proposta..."
                className={cls.input}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className={`text-sm font-medium ${cls.label}`}>
                  Itens ({form.items.filter((i) => i.trim()).length})
                </Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addItemField}
                  className={cls.btnOutline}
                >
                  <Plus className="w-3 h-3 mr-1" /> Item
                </Button>
              </div>
              {form.items.map((item, idx) => (
                <div key={idx} className="flex gap-2 items-start">
                  <GripVertical className={`w-4 h-4 ${cls.textSecondary} mt-2.5 flex-shrink-0`} />
                  <Textarea
                    value={item}
                    onChange={(e) => updateItemField(idx, e.target.value)}
                    rows={2}
                    placeholder="Descrição do item da proposta..."
                    className={`flex-1 ${cls.input}`}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10 mt-1 flex-shrink-0"
                    onClick={() => removeItemField(idx)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className={`text-sm font-medium ${cls.label}`}>
                  Ordem
                </Label>
                <Input
                  type="number"
                  value={form.order}
                  onChange={(e) =>
                    setForm({ ...form, order: Number(e.target.value) })
                  }
                  className={cls.input}
                />
              </div>
              <div className="flex items-center gap-3 pt-6">
                <Switch
                  checked={form.isActive}
                  onCheckedChange={(v) => setForm({ ...form, isActive: v })}
                />
                <Label className={`text-sm font-medium ${cls.label}`}>
                  Ativo
                </Label>
              </div>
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
              Tem certeza que deseja remover esta proposta? Esta ação não pode ser desfeita.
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
