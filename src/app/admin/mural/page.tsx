'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminSearchBar } from '@/components/admin/AdminSearchBar';
import { AdminCard } from '@/components/admin/AdminCard';

interface SupporterItem {
  id: string;
  name: string;
  message: string;
  photoUrl: string;
  donationLink: string;
  order: number;
  isActive: boolean;
}

const emptyItem: Omit<SupporterItem, 'id'> = { name: '', message: '', photoUrl: '', donationLink: '', order: 0, isActive: true };

export default function MuralPage() {
  const { cls } = useAdminTheme();
  const [items, setItems] = useState<SupporterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<SupporterItem | null>(null);
  const [form, setForm] = useState<Omit<SupporterItem, 'id'>>(emptyItem);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/supporters/wall');
      const data = await res.json();
      setItems(data.wall || []);
    } catch {
      toast.error('Erro ao carregar apoiadores');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function openNew() { setEditingItem(null); setForm(emptyItem); setDialogOpen(true); }

  function openEdit(item: SupporterItem) {
    setEditingItem(item);
    setForm({ name: item.name, message: item.message, photoUrl: item.photoUrl, donationLink: item.donationLink, order: item.order, isActive: item.isActive });
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const method = editingItem ? 'PUT' : 'POST';
      const body = editingItem ? { ...form, id: editingItem.id } : form;
      const res = await fetch('/api/admin/supporters/wall', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) { toast.success(editingItem ? '✅ Apoiador atualizado!' : '✅ Apoiador adicionado!'); setDialogOpen(false); load(); }
      else toast.error('Erro ao salvar apoiador');
    } catch { toast.error('Erro de conexão'); } finally { setSaving(false); }
  }

  function confirmDelete(id: string) { setDeleteId(id); setDeleteDialogOpen(true); }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/admin/supporters/wall?id=${deleteId}`, { method: 'DELETE' });
      if (res.ok) { toast.success('🗑️ Apoiador removido!'); setDeleteDialogOpen(false); setDeleteId(null); load(); }
      else toast.error('Erro ao remover apoiador');
    } catch { toast.error('Erro de conexão'); }
  }

  async function toggleActive(item: SupporterItem) {
    try {
      const res = await fetch(`/api/admin/supporters/wall?id=${item.id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: !item.isActive }),
      });
      if (res.ok) load(); else toast.error('Erro ao alterar status');
    } catch { toast.error('Erro de conexão'); }
  }

  const filtered = items.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()));

  if (loading) return (<div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" /></div>);

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="🧱"
        title="MURAL DE APOIADORES"
        subtitle="Gerencie os apoiadores da campanha"
        action={
          <Button onClick={openNew} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
            <Plus className="w-4 h-4 mr-2" />➕ Novo Apoiador
          </Button>
        }
      />

      <AdminSearchBar value={search} onChange={setSearch} placeholder="🔍 Buscar por nome..." />

      {filtered.length === 0 ? (
        <p className={`${cls.emptyText} text-center py-12`}>📭 Nenhum apoiador ainda</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <AdminCard key={item.id} className={!item.isActive ? 'opacity-50' : ''}>
              <div className="p-4">
                <div className="flex items-start gap-3">
                  {item.photoUrl ? (
                    <img src={item.photoUrl} alt={item.name} className="w-12 h-12 rounded-full object-cover flex-shrink-0 border border-[#ff8608]/20" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  ) : (
                    <div className={`w-12 h-12 rounded-full ${cls.card} border border-[#ff8608]/20 flex items-center justify-center flex-shrink-0`}>
                      <span className={`text-lg ${cls.textMuted}`}>{item.name?.charAt(0)?.toUpperCase() || '?'}</span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className={`text-sm font-semibold ${cls.text} truncate`}>{item.name || 'Sem nome'}</h3>
                        <span className={`text-[10px] ${cls.textMuted} mt-0.5 block`}>🔢 Ordem: {item.order}</span>
                      </div>
                      <Switch checked={item.isActive} onCheckedChange={() => toggleActive(item)} />
                    </div>
                    {item.message && <p className={`text-xs ${cls.textSecondary} mt-1 line-clamp-2`}>{item.message}</p>}
                    {item.donationLink && (
                      <a href={item.donationLink} target="_blank" rel="noopener noreferrer" className="text-xs text-[#ff8608] hover:underline mt-1 inline-block truncate max-w-full" title={item.donationLink}>
                        💰 {item.donationLink}
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex justify-end gap-1 mt-3">
                  <Button variant="ghost" size="icon" className={`h-8 w-8 ${cls.textMuted} ${cls.hover}`} onClick={() => openEdit(item)}><Edit className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => confirmDelete(item.id)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} max-w-lg`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>{editingItem ? '✏️ Editar Apoiador' : '🧱 Novo Apoiador'}</DialogTitle>
            <DialogDescription className={cls.textMuted}>{editingItem ? 'Altere os dados do apoiador.' : 'Preencha os dados do novo apoiador.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div><Label className={cls.label}>👤 Nome</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nome do apoiador" className={`mt-1.5 ${cls.input}`} /></div>
            <div><Label className={cls.label}>💬 Mensagem</Label><Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={3} placeholder="Mensagem de apoio..." className={`mt-1.5 ${cls.input}`} /></div>
            <div><Label className={cls.label}>🖼️ URL da Foto</Label><Input value={form.photoUrl} onChange={(e) => setForm({ ...form, photoUrl: e.target.value })} placeholder="https://exemplo.com/foto.jpg" className={`mt-1.5 ${cls.input}`} /></div>
            <div><Label className={cls.label}>💰 Link de Doação</Label><Input value={form.donationLink} onChange={(e) => setForm({ ...form, donationLink: e.target.value })} placeholder="https://doacao.exemplo.com/..." className={`mt-1.5 ${cls.input}`} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className={cls.label}>🔢 Ordem</Label><Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} placeholder="0" className={`mt-1.5 ${cls.input}`} /></div>
              <div className="flex items-center gap-3 pt-6"><Switch checked={form.isActive} onCheckedChange={(checked) => setForm({ ...form, isActive: checked })} /><Label className={`text-sm ${cls.label}`}>✅ Ativo</Label></div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} className={cls.btnOutline}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-[#ff8608] hover:bg-[#e67600] text-white">{saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}{editingItem ? '💾 Atualizar' : '✨ Criar'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} max-w-md`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>⚠️ Confirmar Exclusão</DialogTitle>
            <DialogDescription className={cls.textMuted}>Tem certeza que deseja excluir este apoiador? Esta ação não pode ser desfeita.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className={cls.btnOutline}>Cancelar</Button>
            <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white"><Trash2 className="w-4 h-4 mr-2" />🗑️ Excluir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
