'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminSearchBar } from '@/components/admin/AdminSearchBar';
import { AdminCard } from '@/components/admin/AdminCard';

interface SocialLink {
  id: string; platform: string; url: string; icon: string; label: string; order: number; isActive: boolean;
}

const emptyForm = { platform: '', url: '', icon: '', label: '', order: 0, isActive: true };

export default function RedesSociaisPage() {
  const { cls } = useAdminTheme();
  const [items, setItems] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<SocialLink | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      const res = await fetch(`/api/admin/social-links?${params}`);
      const data = await res.json();
      setItems(data.links || []);
    } catch { toast.error('Erro ao carregar links sociais'); } finally { setLoading(false); }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  function openNew() { setEditingItem(null); setForm({ ...emptyForm, order: items.length }); setDialogOpen(true); }
  function openEdit(item: SocialLink) {
    setEditingItem(item);
    setForm({ platform: item.platform, url: item.url, icon: item.icon, label: item.label, order: item.order, isActive: item.isActive });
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
      const res = await fetch('/api/admin/social-links', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.ok) { toast.success(editingItem ? '✅ Link atualizado!' : '✅ Link criado!'); setDialogOpen(false); load(); }
      else { const data = await res.json(); toast.error(data.error || 'Erro ao salvar'); }
    } catch { toast.error('Erro de conexão'); } finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!deletingId) return;
    setDeleting(deletingId);
    try {
      const res = await fetch('/api/admin/social-links', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: deletingId }) });
      if (res.ok) { toast.success('🗑️ Link removido!'); load(); } else toast.error('Erro ao remover');
    } catch { toast.error('Erro de conexão'); } finally { setDeleting(null); setDeleteDialogOpen(false); setDeletingId(null); }
  }

  async function toggleActive(item: SocialLink) {
    try {
      const res = await fetch('/api/admin/social-links', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: item.id, isActive: !item.isActive }) });
      if (res.ok) load(); else toast.error('Erro ao alterar status');
    } catch { toast.error('Erro de conexão'); }
  }

  async function handleReorder(item: SocialLink, direction: 'up' | 'down') {
    const idx = items.findIndex((i) => i.id === item.id);
    if (direction === 'up' && idx <= 0) return;
    if (direction === 'down' && idx >= items.length - 1) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    const swapItem = items[swapIdx];
    try {
      await fetch('/api/admin/social-links', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: item.id, order: swapItem.order }) });
      await fetch('/api/admin/social-links', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: swapItem.id, order: item.order }) });
      load();
    } catch { toast.error('Erro ao reordenar'); }
  }

  if (loading) return (<div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" /></div>);

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="🔗"
        title="REDES SOCIAIS"
        subtitle="Gerencie os links das redes sociais"
        action={
          <Button size="sm" onClick={openNew} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
            <Plus className="w-4 h-4 mr-1" /> ➕ Novo Link
          </Button>
        }
      />

      <AdminSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Buscar por plataforma ou label..."
      />

      {items.length === 0 ? (
        <p className={`${cls.emptyText} text-center py-12`}>📭 Nenhum link social ainda</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <AdminCard key={item.id} className={!item.isActive ? 'opacity-50' : ''}>
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-semibold ${cls.text}`}>{item.platform || 'Sem plataforma'}</span>
                    {item.icon && <code className={`text-[10px] ${cls.textMuted} ${cls.card} px-1.5 py-0.5 rounded border ${cls.border}`}>{item.icon}</code>}
                  </div>
                  <div className={`flex items-center gap-2 text-xs ${cls.textSecondary}`}>
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-[#ff8608] hover:underline truncate max-w-xs inline-flex items-center gap-1">
                      <ExternalLink className="w-3 h-3 shrink-0" />{item.url || 'Sem URL'}
                    </a>
                  </div>
                  {item.label && <p className={`text-xs ${cls.textMuted}`}>🏷️ Label: {item.label}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex flex-col gap-0.5">
                    <button onClick={() => handleReorder(item, 'up')} className={`p-0.5 rounded ${cls.hover} ${cls.textMuted} hover:${cls.text} transition-colors text-xs leading-none`} aria-label="Mover para cima">▲</button>
                    <button onClick={() => handleReorder(item, 'down')} className={`p-0.5 rounded ${cls.hover} ${cls.textMuted} hover:${cls.text} transition-colors text-xs leading-none`} aria-label="Mover para baixo">▼</button>
                  </div>
                  <span className={`text-[10px] ${cls.textMuted} w-6 text-center`}>{item.order}</span>
                  <Switch checked={item.isActive} onCheckedChange={() => toggleActive(item)} />
                  <Button variant="ghost" size="icon" className={`h-8 w-8 ${cls.textMuted} hover:${cls.text} ${cls.hover}`} onClick={() => openEdit(item)}><Edit className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => confirmDelete(item.id)} disabled={deleting === item.id}>
                    {deleting === item.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      {/* Quick Preview */}
      {items.filter((i) => i.isActive).length > 0 && (
        <AdminCard>
          <div className="p-4 pb-2"><h3 className={`text-sm font-semibold ${cls.textSecondary}`}>👀 Pré-visualização</h3></div>
          <div className="px-4 pb-4 flex flex-wrap gap-3">
            {items.filter((i) => i.isActive).map((item) => (
              <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg ${cls.hover} border ${cls.border} hover:border-[#ff8608]/30 transition-all text-sm`}>
                <ExternalLink className="w-3.5 h-3.5 text-[#ff8608]" />
                <span className={`${cls.textSecondary} text-xs`}>{item.label || item.platform}</span>
              </a>
            ))}
          </div>
        </AdminCard>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} ${cls.text} max-w-lg`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>{editingItem ? '✏️ Editar Link Social' : '🔗 Novo Link Social'}</DialogTitle>
            <DialogDescription className={cls.textMuted}>{editingItem ? 'Altere os dados do link.' : 'Preencha os dados do novo link social.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>📱 Plataforma</Label><Input value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} placeholder="Ex: Instagram, Facebook, Twitter" className={cls.input} /></div>
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>🔗 URL</Label><Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." className={cls.input} /></div>
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>🔤 Nome do Ícone</Label><Input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="Ex: instagram, facebook, twitter" className={cls.input} /></div>
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>🏷️ Label</Label><Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Texto exibido no link" className={cls.input} /></div>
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
              Tem certeza que deseja remover este link social? Esta ação não pode ser desfeita.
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