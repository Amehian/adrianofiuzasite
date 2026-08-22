'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';

interface VoiceItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  photoUrl: string;
  order: number;
  active: boolean;
}

const emptyItem: Omit<VoiceItem, 'id'> = {
  name: '',
  role: '',
  quote: '',
  photoUrl: '',
  order: 0,
  active: true,
};

export default function VoicesPage() {
  const [items, setItems] = useState<VoiceItem[]>([]);
  const { cls } = useAdminTheme();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<VoiceItem | null>(null);
  const [form, setForm] = useState<Omit<VoiceItem, 'id'>>(emptyItem);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/voices');
      const data = await res.json();
      setItems(data.voices || []);
    } catch {
      toast.error('Erro ao carregar vozes');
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

  function openEdit(item: VoiceItem) {
    setEditingItem(item);
    setForm({
      name: item.name,
      role: item.role,
      quote: item.quote,
      photoUrl: item.photoUrl,
      order: item.order,
      active: item.active,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const url = editingItem
        ? `/api/admin/voices?id=${editingItem.id}`
        : '/api/admin/voices';
      const method = editingItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success(editingItem ? 'Voz atualizada!' : 'Voz adicionada!');
        setDialogOpen(false);
        load();
      } else {
        toast.error('Erro ao salvar voz');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remover esta voz?')) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/voices?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Voz removida!');
        load();
      } else {
        toast.error('Erro ao remover voz');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setDeleting(null);
    }
  }

  async function toggleActive(item: VoiceItem) {
    try {
      const res = await fetch(`/api/admin/voices?id=${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, active: !item.active }),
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
    (v) =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.role.toLowerCase().includes(search.toLowerCase())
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold {cls.headerTitle} font-[family-name:var(--font-anton)] tracking-wide">
            VOZES QUE APOIAM
          </h2>
          <p className="{cls.headerSub} text-sm">Gerencie os depoimentos de apoiadores</p>
        </div>
        <Button
          size="sm"
          onClick={openNew}
          className="bg-[#ff8608] hover:bg-[#e67600] text-white"
        >
          <Plus className="w-4 h-4 mr-1" /> Nova Voz
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 {cls.textMuted}" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome ou cargo..."
          className="pl-9 {cls.input}"
        />
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <p className="text-center {cls.emptyText} py-12">Nenhum item ainda</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-xl {cls.card} border {cls.cardBorder} overflow-hidden"
            >
              <div className="p-4">
                <div className="flex items-start gap-3">
                  {item.photoUrl ? (
                    <img
                      src={item.photoUrl}
                      alt={item.name}
                      className="w-12 h-12 rounded-full object-cover flex-shrink-0 border border-[#ff8608]/20"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[#1a1a1a] border border-[#ff8608]/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-lg text-gray-600">
                        {item.name?.charAt(0)?.toUpperCase() || '?'}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold {cls.text} truncate">
                          {item.name || 'Sem nome'}
                        </h3>
                        {item.role && (
                          <p className="text-xs text-[#ff8608]">{item.role}</p>
                        )}
                        <p className="text-xs {cls.textMuted} mt-0.5">Ordem: {item.order}</p>
                      </div>
                      <Switch
                        checked={item.active}
                        onCheckedChange={() => toggleActive(item)}
                      />
                    </div>
                    {item.quote && (
                      <p className="text-xs text-gray-400 mt-2 italic line-clamp-3">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex justify-end gap-1 mt-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-gray-400 hover:text-white hover:bg-white/10"
                    onClick={() => openEdit(item)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    onClick={() => handleDelete(item.id)}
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
          ))}
        </div>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="{cls.dialogBg} border {cls.dialogBorder} text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingItem ? 'Editar Voz' : 'Nova Voz'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium {cls.label}">Nome</label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nome completo"
                  className="{cls.input}"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium {cls.label}">Cargo / Função</label>
                <Input
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="Ex: Educadora, Ativista..."
                  className="{cls.input}"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium {cls.label}">Depoimento</label>
              <Textarea
                value={form.quote}
                onChange={(e) => setForm({ ...form, quote: e.target.value })}
                rows={4}
                placeholder="O depoimento da pessoa..."
                className="{cls.input}"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium {cls.label}">URL da Foto</label>
              <Input
                value={form.photoUrl}
                onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                placeholder="https://exemplo.com/foto.jpg"
                className="{cls.input}"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium {cls.label}">Ordem</label>
              <Input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                placeholder="0"
                className="{cls.input}"
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.active}
                onCheckedChange={(checked) => setForm({ ...form, active: checked })}
              />
              <label className="text-sm text-gray-300">Ativo</label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="{cls.btnOutline}"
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
    </div>
  );
}
