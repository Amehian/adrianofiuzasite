'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2, Star, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminSearchBar } from '@/components/admin/AdminSearchBar';
import { AdminCard } from '@/components/admin/AdminCard';

interface EventItem {
  id: string; title: string; description: string; date: string; location: string;
  link: string; type: 'campaign' | 'meeting' | 'cultural'; important: boolean; order: number; isActive: boolean;
}

const emptyForm = { title: '', description: '', date: '', location: '', link: '', type: 'campaign' as const, important: false, order: 0, isActive: true };

const typeLabels: Record<string, string> = { campaign: '🎯 Campanha', meeting: '🤝 Reunião', cultural: '🎭 Cultural' };
const typeColors: Record<string, string> = {
  campaign: 'bg-[#ff8608]/15 text-[#ff8608] border-[#ff8608]/20',
  meeting: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  cultural: 'bg-pink-500/15 text-pink-400 border-pink-500/20',
};

export default function EventosPage() {
  const { cls } = useAdminTheme();
  const [items, setItems] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<EventItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      const res = await fetch(`/api/admin/events?${params}`);
      const data = await res.json();
      setItems(data.events || []);
    } catch { toast.error('Erro ao carregar eventos'); } finally { setLoading(false); }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  function openNew() { setEditingItem(null); setForm({ ...emptyForm, order: items.length }); setDialogOpen(true); }
  function openEdit(item: EventItem) {
    setEditingItem(item);
    setForm({ title: item.title, description: item.description, date: item.date, location: item.location, link: item.link, type: item.type as EventItem['type'], important: item.important, order: item.order, isActive: item.isActive });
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
      const res = await fetch('/api/admin/events', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.ok) { toast.success(editingItem ? '✅ Evento atualizado!' : '✅ Evento criado!'); setDialogOpen(false); load(); }
      else { const data = await res.json(); toast.error(data.error || 'Erro ao salvar'); }
    } catch { toast.error('Erro de conexão'); } finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!deletingId) return;
    setDeleting(deletingId);
    try {
      const res = await fetch('/api/admin/events', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: deletingId }) });
      if (res.ok) { toast.success('🗑️ Evento removido!'); load(); } else toast.error('Erro ao remover');
    } catch { toast.error('Erro de conexão'); } finally { setDeleting(null); setDeleteDialogOpen(false); setDeletingId(null); }
  }

  async function toggleActive(item: EventItem) {
    try {
      const res = await fetch('/api/admin/events', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: item.id, isActive: !item.isActive }) });
      if (res.ok) load(); else toast.error('Erro ao alterar status');
    } catch { toast.error('Erro de conexão'); }
  }

  async function toggleImportant(item: EventItem) {
    try {
      const res = await fetch('/api/admin/events', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: item.id, important: !item.important }) });
      if (res.ok) load(); else toast.error('Erro ao alterar importância');
    } catch { toast.error('Erro de conexão'); }
  }

  if (loading) return (<div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" /></div>);

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="📅"
        title="EVENTOS"
        subtitle="Gerencie os eventos da campanha"
        action={
          <Button size="sm" onClick={openNew} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
            <Plus className="w-4 h-4 mr-1" /> ➕ Novo Evento
          </Button>
        }
      />

      <AdminSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Buscar por título, descrição ou local..."
      />

      {items.length === 0 ? (
        <p className={`${cls.emptyText} text-center py-12`}>📭 Nenhum evento ainda</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <AdminCard key={item.id} className={`${item.important ? 'border-[#ff8608]/40 shadow-[0_0_15px_rgba(255,134,8,0.1)]' : ''} ${!item.isActive ? 'opacity-50' : ''}`}>
              <div className="p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className={`text-sm font-semibold ${cls.text} truncate`}>{item.title || 'Sem título'}</h3>
                      <Badge variant="secondary" className={`text-[10px] ${typeColors[item.type] || ''}`}>{typeLabels[item.type] || item.type}</Badge>
                      {item.important && <button onClick={() => toggleImportant(item)} className="p-0"><Star className="w-4 h-4 fill-[#ff8608] text-[#ff8608]" /></button>}
                    </div>
                    {item.description && <p className={`text-xs ${cls.textMuted} line-clamp-2`}>{item.description}</p>}
                    <div className={`flex items-center gap-3 text-xs ${cls.textMuted} flex-wrap`}>
                      {item.date && <span>📅 {item.date}</span>}
                      {item.location && <span>📍 {item.location}</span>}
                      {item.link && <a href={item.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#ff8608] hover:underline"><ExternalLink className="w-3 h-3" /> Link</a>}
                    </div>
                    <span className={`text-[10px] ${cls.textMuted}`}>🔢 Ordem: {item.order}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!item.important && <button onClick={() => toggleImportant(item)} className={`p-2 rounded-lg transition-colors ${cls.hover}`}><Star className={`w-4 h-4 ${cls.textMuted}`} /></button>}
                    <Switch checked={item.isActive} onCheckedChange={() => toggleActive(item)} />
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
            <DialogTitle className={cls.text}>{editingItem ? '✏️ Editar Evento' : '📅 Novo Evento'}</DialogTitle>
            <DialogDescription className={cls.textMuted}>{editingItem ? 'Altere os dados do evento.' : 'Preencha os dados do novo evento.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>📝 Título</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Título do evento" className={cls.input} /></div>
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>📄 Descrição</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Descrição do evento..." className={cls.input} /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>📅 Data</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={cls.input} /></div>
              <div className="space-y-1">
                <Label className={`text-sm font-medium ${cls.label}`}>📂 Tipo</Label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as EventItem['type'] })} className={`w-full border rounded-md px-3 py-2 text-sm ${cls.card} ${cls.text} border-[#ff8608]/20 focus:border-[#ff8608] focus:outline-none`}>
                  <option value="campaign" className={cls.card}>🎯 Campanha</option>
                  <option value="meeting" className={cls.card}>🤝 Reunião</option>
                  <option value="cultural" className={cls.card}>🎭 Cultural</option>
                </select>
              </div>
            </div>
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>📍 Local</Label><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Local do evento" className={cls.input} /></div>
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>🔗 Link</Label><Input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://..." className={cls.input} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>🔢 Ordem</Label><Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} className={cls.input} /></div>
              <div className="flex items-center gap-3 pt-6"><Switch checked={form.important} onCheckedChange={(checked) => setForm({ ...form, important: checked })} /><Label className={`text-sm ${cls.label}`}>⭐ Importante</Label></div>
            </div>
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
              Tem certeza que deseja remover este evento? Esta ação não pode ser desfeita.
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