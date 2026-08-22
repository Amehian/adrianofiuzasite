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

interface FAQItem {
  id: string; question: string; answer: string; order: number; isActive: boolean;
}

const emptyForm = { question: '', answer: '', order: 0, isActive: true };

export default function FAQsPage() {
  const { cls } = useAdminTheme();
  const [items, setItems] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<FAQItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      const res = await fetch(`/api/admin/faqs?${params}`);
      const data = await res.json();
      setItems(data.faqs || []);
    } catch { toast.error('Erro ao carregar FAQs'); } finally { setLoading(false); }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  function openNew() { setEditingItem(null); setForm({ ...emptyForm, order: items.length }); setDialogOpen(true); }
  function openEdit(item: FAQItem) {
    setEditingItem(item);
    setForm({ question: item.question, answer: item.answer, order: item.order, isActive: item.isActive });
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
      const res = await fetch('/api/admin/faqs', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.ok) { toast.success(editingItem ? '✅ FAQ atualizada!' : '✅ FAQ criada!'); setDialogOpen(false); load(); }
      else { const data = await res.json(); toast.error(data.error || 'Erro ao salvar'); }
    } catch { toast.error('Erro de conexão'); } finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!deletingId) return;
    setDeleting(deletingId);
    try {
      const res = await fetch('/api/admin/faqs', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: deletingId }) });
      if (res.ok) { toast.success('🗑️ FAQ removida!'); load(); } else toast.error('Erro ao remover');
    } catch { toast.error('Erro de conexão'); } finally { setDeleting(null); setDeleteDialogOpen(false); setDeletingId(null); }
  }

  async function toggleActive(item: FAQItem) {
    try {
      const res = await fetch('/api/admin/faqs', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: item.id, isActive: !item.isActive }) });
      if (res.ok) load(); else toast.error('Erro ao alterar status');
    } catch { toast.error('Erro de conexão'); }
  }

  if (loading) return (<div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" /></div>);

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="❓"
        title="FAQs"
        subtitle="Gerencie as perguntas frequentes"
        action={
          <Button size="sm" onClick={openNew} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
            <Plus className="w-4 h-4 mr-1" /> ➕ Nova FAQ
          </Button>
        }
      />

      <AdminSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Buscar por pergunta ou resposta..."
      />

      {items.length === 0 ? (
        <p className={`${cls.emptyText} text-center py-12`}>📭 Nenhuma FAQ ainda</p>
      ) : (
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {items.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <AdminCard key={item.id} className={!item.isActive ? 'opacity-50' : ''}>
                <div className="p-4 flex items-start justify-between gap-3">
                  <button onClick={() => setExpandedId(isExpanded ? null : item.id)} className="flex-1 min-w-0 text-left">
                    <div className="flex items-center gap-2">
                      <span className={`${cls.textMuted} transition-transform ${isExpanded ? 'rotate-90' : ''}`}>▶</span>
                      <h3 className={`text-sm font-semibold ${cls.text} truncate`}>{item.question || 'Sem pergunta'}</h3>
                    </div>
                    {isExpanded && item.answer && <p className={`text-xs ${cls.textSecondary} mt-2 leading-relaxed whitespace-pre-wrap`}>{item.answer}</p>}
                    {!isExpanded && item.answer && <p className={`text-xs ${cls.textMuted} mt-1 line-clamp-1`}>{item.answer}</p>}
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[10px] ${cls.textMuted}`}>#{item.order}</span>
                    <Switch checked={item.isActive} onCheckedChange={() => toggleActive(item)} />
                    <Button variant="ghost" size="icon" className={`h-8 w-8 ${cls.textMuted} hover:${cls.text} ${cls.hover}`} onClick={() => openEdit(item)}><Edit className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => confirmDelete(item.id)} disabled={deleting === item.id}>
                      {deleting === item.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </AdminCard>
            );
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} ${cls.text} max-w-lg`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>{editingItem ? '✏️ Editar FAQ' : '❓ Nova FAQ'}</DialogTitle>
            <DialogDescription className={cls.textMuted}>{editingItem ? 'Altere os dados da FAQ.' : 'Preencha os dados da nova FAQ.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>❓ Pergunta</Label><Input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} placeholder="Pergunta frequente..." className={cls.input} /></div>
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>💡 Resposta</Label><Textarea value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} rows={5} placeholder="Resposta detalhada..." className={cls.input} /></div>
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
              Tem certeza que deseja remover esta FAQ? Esta ação não pode ser desfeita.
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