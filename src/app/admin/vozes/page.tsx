'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2, Quote, UserCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminSearchBar } from '@/components/admin/AdminSearchBar';
import { AdminCard } from '@/components/admin/AdminCard';

interface VoiceItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  photoUrl: string;
  order: number;
  isActive: boolean;
}

const emptyForm: Omit<VoiceItem, 'id'> = {
  name: '',
  role: '',
  quote: '',
  photoUrl: '',
  order: 0,
  isActive: true,
};

export default function VozesPage() {
  const { cls } = useAdminTheme();
  const [items, setItems] = useState<VoiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<VoiceItem | null>(null);
  const [form, setForm] = useState<Omit<VoiceItem, 'id'>>(emptyForm);
  const [saving, setSaving] = useState(false);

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

  useEffect(() => { load(); }, [load]);

  function openNew() {
    setEditingItem(null);
    setForm(emptyForm);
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
      isActive: item.isActive,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const method = editingItem ? 'PUT' : 'POST';
      const body = editingItem ? { ...form, id: editingItem.id } : form;
      const res = await fetch('/api/admin/voices', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success(editingItem ? '✅ Depoimento atualizado!' : '✅ Depoimento criado!');
        setDialogOpen(false);
        load();
      } else {
        toast.error('Erro ao salvar depoimento');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(id: string) {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      const res = await fetch('/api/admin/voices', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: deleteId }),
      });
      if (res.ok) {
        toast.success('🗑️ Depoimento excluído!');
        setDeleteDialogOpen(false);
        setDeleteId(null);
        load();
      } else {
        toast.error('Erro ao excluir depoimento');
      }
    } catch {
      toast.error('Erro de conexão');
    }
  }

  async function toggleActive(item: VoiceItem) {
    try {
      const res = await fetch('/api/admin/voices', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, isActive: !item.isActive }),
      });
      if (res.ok) load();
      else toast.error('Erro ao alterar status');
    } catch {
      toast.error('Erro de conexão');
    }
  }

  const filtered = items.filter(
    (v) =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.role.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" />
    </div>
  );

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="🗣️"
        title="VOZES DE APOIO"
        subtitle="Gerencie os depoimentos de apoiadores"
        action={
          <Button onClick={openNew} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
            <Plus className="w-4 h-4 mr-2" />✨ Adicionar Depoimento
          </Button>
        }
      />

      <AdminSearchBar value={search} onChange={setSearch} placeholder="Buscar por nome ou cargo..." />

      {filtered.length === 0 ? (
        <AdminCard className="p-12 text-center">
          <Quote className={`w-12 h-12 ${cls.textMuted} mx-auto mb-4`} />
          <p className={cls.emptyText}>📭 Nenhum depoimento cadastrado.</p>
          <p className={`text-sm mt-1 ${cls.textMuted}`}>Clique em &quot;✨ Adicionar Depoimento&quot; para começar.</p>
        </AdminCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[calc(100vh-260px)] overflow-y-auto">
          {filtered.sort((a, b) => a.order - b.order).map((item) => (
            <AdminCard key={item.id} className={!item.isActive ? 'opacity-50' : ''}>
              <div className="p-5 space-y-4">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-full ${cls.card} border ${cls.border} flex-shrink-0 overflow-hidden`}>
                    {item.photoUrl ? (
                      <img src={item.photoUrl} alt={item.name} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><UserCircle className={`w-8 h-8 ${cls.textMuted}`} /></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`${cls.text} font-medium truncate`}>{item.name}</h3>
                    <p className="text-sm text-[#ff8608]">{item.role}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <Badge variant="secondary" className={cls.badgeInactive}>#{item.order}</Badge>
                    <Switch checked={item.isActive} onCheckedChange={() => toggleActive(item)} />
                  </div>
                </div>
                <blockquote className={`${cls.textSecondary} text-sm italic border-l-2 border-[#ff8608]/40 pl-3 line-clamp-4`}>
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <div className="flex items-center justify-end gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(item)} className={`${cls.textMuted} ${cls.hover}`}><Edit className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => confirmDelete(item.id)} className="text-red-400 hover:text-red-300 hover:bg-red-500/10"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} max-w-lg max-h-[90vh] overflow-y-auto`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>{editingItem ? '✏️ Editar Depoimento' : '✨ Novo Depoimento'}</DialogTitle>
            <DialogDescription className={cls.textMuted}>{editingItem ? 'Altere os dados do depoimento abaixo.' : 'Preencha os dados do novo depoimento.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div><Label className={cls.label}>👤 Nome</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nome do apoiador" className={`mt-1.5 ${cls.input}`} /></div>
            <div><Label className={cls.label}>💼 Cargo/Função</Label><Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Ex: Líder comunitário, Empresário..." className={`mt-1.5 ${cls.input}`} /></div>
            <div><Label className={cls.label}>💬 Depoimento</Label><Textarea value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} placeholder="Escreva o depoimento do apoiador..." rows={5} className={`mt-1.5 ${cls.input} resize-none`} /></div>
            <div><Label className={cls.label}>🖼️ URL da Foto</Label><Input value={form.photoUrl} onChange={(e) => setForm({ ...form, photoUrl: e.target.value })} placeholder="https://exemplo.com/foto.jpg" className={`mt-1.5 ${cls.input}`} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className={cls.label}>🔢 Ordem</Label><Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 0 })} placeholder="0" className={`mt-1.5 ${cls.input}`} /></div>
              <div className="flex items-center gap-3 pt-6"><Switch checked={form.isActive} onCheckedChange={(checked) => setForm({ ...form, isActive: checked })} /><Label className={`text-sm ${cls.label}`}>✅ Ativo</Label></div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} className={cls.btnOutline}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving || !form.name || !form.quote} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}{saving ? '⏳ Salvando...' : '💾 Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} max-w-md`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>⚠️ Confirmar Exclusão</DialogTitle>
            <DialogDescription className={cls.textMuted}>Tem certeza que deseja excluir este depoimento? Esta ação não pode ser desfeita.</DialogDescription>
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
