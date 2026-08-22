'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminSearchBar } from '@/components/admin/AdminSearchBar';
import { AdminCard } from '@/components/admin/AdminCard';

interface PartnerItem {
  id: string; name: string; short: string; color: string; order: number; isActive: boolean;
}

const emptyForm = { name: '', short: '', color: '#ff8608', order: 0, isActive: true };

export default function ParceirosPage() {
  const { cls } = useAdminTheme();
  const [items, setItems] = useState<PartnerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<PartnerItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      const res = await fetch(`/api/admin/partners?${params}`);
      const data = await res.json();
      setItems(data.partners || []);
    } catch { toast.error('Erro ao carregar parceiros'); } finally { setLoading(false); }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  function openNew() { setEditingItem(null); setForm({ ...emptyForm, order: items.length }); setDialogOpen(true); }
  function openEdit(item: PartnerItem) {
    setEditingItem(item);
    setForm({ name: item.name, short: item.short, color: item.color, order: item.order, isActive: item.isActive });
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
      const body = editingItem ? { ...form, id: editingItem.id } : form;
      const res = await fetch('/api/admin/partners', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.ok) { toast.success(editingItem ? '✅ Parceiro atualizado!' : '✅ Parceiro criado!'); setDialogOpen(false); load(); }
      else { const data = await res.json(); toast.error(data.error || 'Erro ao salvar'); }
    } catch { toast.error('Erro de conexão'); } finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!deletingId) return;
    setDeleting(deletingId);
    try {
      const res = await fetch('/api/admin/partners', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: deletingId }) });
      if (res.ok) { toast.success('🗑️ Parceiro removido!'); load(); } else toast.error('Erro ao remover');
    } catch { toast.error('Erro de conexão'); } finally { setDeleting(null); setDeleteDialogOpen(false); setDeletingId(null); }
  }

  async function toggleActive(item: PartnerItem) {
    try {
      const res = await fetch('/api/admin/partners', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: item.id, isActive: !item.isActive }) });
      if (res.ok) load(); else toast.error('Erro ao alterar status');
    } catch { toast.error('Erro de conexão'); }
  }

  if (loading) return (<div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" /></div>);

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="🤝"
        title="PARCEIROS"
        subtitle="Gerencie os parceiros da campanha"
        action={
          <Button size="sm" onClick={openNew} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
            <Plus className="w-4 h-4 mr-1" /> ➕ Novo Parceiro
          </Button>
        }
      />

      <AdminSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Buscar por nome..."
      />

      {items.length === 0 ? (
        <p className={`${cls.emptyText} text-center py-12`}>📭 Nenhum parceiro ainda</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {items.map((item) => (
            <AdminCard key={item.id} className={!item.isActive ? 'opacity-50' : ''}>
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-4 h-4 rounded-full shrink-0 border border-white/10" style={{ backgroundColor: item.color || '#ff8608' }} />
                    <div className="min-w-0">
                      <h3 className={`text-sm font-semibold ${cls.text} truncate`}>{item.name || 'Sem nome'}</h3>
                      {item.short && <p className={`text-xs ${cls.textMuted} truncate`}>{item.short}</p>}
                    </div>
                  </div>
                  <Switch checked={item.isActive} onCheckedChange={() => toggleActive(item)} />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className={`text-[10px] ${cls.textMuted}`}>#{item.order}</span>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className={`h-8 w-8 ${cls.textMuted} hover:${cls.text} ${cls.hover}`} onClick={() => openEdit(item)}><Edit className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => confirmDelete(item.id)} disabled={deleting === item.id}>
                      {deleting === item.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} ${cls.text} max-w-lg`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>{editingItem ? '✏️ Editar Parceiro' : '🤝 Novo Parceiro'}</DialogTitle>
            <DialogDescription className={cls.textMuted}>{editingItem ? 'Altere os dados do parceiro.' : 'Preencha os dados do novo parceiro.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>📝 Nome</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nome completo do parceiro" className={cls.input} /></div>
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>🔤 Nome Curto</Label><Input value={form.short} onChange={(e) => setForm({ ...form, short: e.target.value })} placeholder="Sigla ou abreviação" className={cls.input} /></div>
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>🎨 Cor</Label>
              <div className="flex items-center gap-3">
                <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className={`w-10 h-10 rounded-md border ${cls.border} cursor-pointer bg-transparent`} />
                <Input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} placeholder="#ff8608" className={`flex-1 ${cls.input}`} />
              </div>
            </div>
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>🔢 Ordem</Label><Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} className={cls.input} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} className={cls.btnOutline}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-[#ff8608] hover:bg-[#e67600] text-white">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}{editingItem ? '💾 Atualizar' : '✨ Criar'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} ${cls.text} max-w-sm`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>Confirmar exclusão</DialogTitle>
            <DialogDescription className={cls.textMuted}>
              Tem certeza que deseja remover este parceiro? Esta ação não pode ser desfeita.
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