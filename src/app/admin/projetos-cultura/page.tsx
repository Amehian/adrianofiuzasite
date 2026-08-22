'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Edit, Loader2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminSearchBar } from '@/components/admin/AdminSearchBar';
import { AdminCard } from '@/components/admin/AdminCard';

interface ProjectItem {
  id: string; title: string; description: string; category: string; icon: string;
  igLink: string; credits: string; images: string[]; order: number; isActive: boolean;
}

const emptyItem: Omit<ProjectItem, 'id'> = { title: '', description: '', category: '', icon: '', igLink: '', credits: '', images: [], order: 0, isActive: true };

function parseImages(val: unknown): string[] {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try { const parsed = JSON.parse(val); if (Array.isArray(parsed)) return parsed; } catch { return val.split(',').map((s) => s.trim()).filter(Boolean); }
  }
  return [];
}

export default function ProjetosCulturaPage() {
  const { cls } = useAdminTheme();
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<ProjectItem | null>(null);
  const [form, setForm] = useState<Omit<ProjectItem, 'id'>>(emptyItem);
  const [imagesInput, setImagesInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/projects-culture');
      const data = await res.json();
      const raw = data.items || data.projects || [];
      setItems(raw.map((item: ProjectItem) => ({ ...item, images: parseImages(item.images) })));
    } catch { toast.error('Erro ao carregar projetos'); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  function openNew() { setEditingItem(null); setForm(emptyItem); setImagesInput(''); setDialogOpen(true); }
  function openEdit(item: ProjectItem) {
    setEditingItem(item);
    setForm({ title: item.title, description: item.description, category: item.category, icon: item.icon, igLink: item.igLink, credits: item.credits, images: item.images, order: item.order, isActive: item.isActive });
    setImagesInput(item.images.join(', '));
    setDialogOpen(true);
  }

  function confirmDelete(id: string) {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const parsedImages = imagesInput.split(',').map((s) => s.trim()).filter(Boolean);
      const payload = { ...form, images: parsedImages };
      const url = editingItem ? `/api/admin/projects-culture?id=${editingItem.id}` : '/api/admin/projects-culture';
      const method = editingItem ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (res.ok) { toast.success(editingItem ? '✅ Projeto atualizado!' : '✅ Projeto criado!'); setDialogOpen(false); load(); }
      else toast.error('Erro ao salvar projeto');
    } catch { toast.error('Erro de conexão'); } finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!deletingId) return;
    setDeleting(deletingId);
    try {
      const res = await fetch(`/api/admin/projects-culture?id=${deletingId}`, { method: 'DELETE' });
      if (res.ok) { toast.success('🗑️ Projeto removido!'); load(); } else toast.error('Erro ao remover projeto');
    } catch { toast.error('Erro de conexão'); } finally { setDeleting(null); setDeleteDialogOpen(false); setDeletingId(null); }
  }

  const filtered = items.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()));

  if (loading) return (<div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" /></div>);

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="🎨"
        title="PROJETOS & CULTURA"
        subtitle="Gerencie projetos culturais e iniciativas"
        action={
          <Button size="sm" onClick={openNew} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
            <Plus className="w-4 h-4 mr-1" /> ➕ Novo Projeto
          </Button>
        }
      />

      <AdminSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Buscar por título ou categoria..."
      />

      {filtered.length === 0 ? (
        <p className={`${cls.emptyText} text-center py-12`}>📭 Nenhum projeto cadastrado</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <AdminCard key={item.id} className={!item.isActive ? 'opacity-50' : ''}>
              {item.images.length > 0 && (
                <div className="flex gap-1 p-2 pb-0 overflow-hidden">
                  {item.images.slice(0, 4).map((img, idx) => (
                    <div key={idx} className={`w-16 h-16 rounded-md ${cls.card} overflow-hidden shrink-0`}>
                      <img src={img} alt={`${item.title} ${idx + 1}`} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    </div>
                  ))}
                  {item.images.length > 4 && <div className={`w-16 h-16 rounded-md ${cls.card} flex items-center justify-center text-xs ${cls.textSecondary} shrink-0`}>+{item.images.length - 4}</div>}
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 flex-1 min-w-0">
                    {item.icon && <span className="text-2xl shrink-0">{item.icon}</span>}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className={`text-sm font-semibold ${cls.text} truncate`}>{item.title || 'Sem título'}</h3>
                        {!item.isActive && <Badge variant="outline" className={cls.badgeInactive}>Inativo</Badge>}
                      </div>
                      {item.category && <p className="text-xs text-[#ff8608] mt-0.5">📂 {item.category}</p>}
                      {item.description && <p className={`text-xs ${cls.textMuted} mt-1 line-clamp-2`}>{item.description}</p>}
                      {item.credits && <p className={`text-xs ${cls.textMuted} mt-1`}>👤 Créditos: {item.credits}</p>}
                      <span className={`text-[10px] ${cls.textMuted} mt-0.5 block`}>🔢 Ordem: {item.order}</span>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-1 mt-3">
                  {item.igLink && <a href={item.igLink} target="_blank" rel="noopener noreferrer"><Button variant="ghost" size="icon" className={`h-8 w-8 ${cls.textMuted} hover:${cls.text} ${cls.hover}`}><ExternalLink className="w-4 h-4" /></Button></a>}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} max-w-lg max-h-[90vh] overflow-y-auto ${cls.text}`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>{editingItem ? '✏️ Editar Projeto' : '🎨 Novo Projeto'}</DialogTitle>
            <DialogDescription className={cls.textMuted}>{editingItem ? 'Altere os dados do projeto.' : 'Preencha os dados do novo projeto.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>😀 Ícone (emoji)</Label><Input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="🎨" className={cls.input} /></div>
              <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>🔢 Ordem</Label><Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} placeholder="0" className={cls.input} /></div>
            </div>
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>📝 Título</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Título do projeto" className={cls.input} /></div>
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>📄 Descrição</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} placeholder="Descrição do projeto..." className={cls.input} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>📂 Categoria</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Ex: Música, Dança, Arte..." className={cls.input} /></div>
              <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>👤 Créditos</Label><Input value={form.credits} onChange={(e) => setForm({ ...form, credits: e.target.value })} placeholder="Créditos do projeto" className={cls.input} /></div>
            </div>
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>🔗 Link do Instagram</Label><Input value={form.igLink} onChange={(e) => setForm({ ...form, igLink: e.target.value })} placeholder="https://instagram.com/..." className={cls.input} /></div>
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>🖼️ Imagens <span className={cls.textMuted}>(URLs separadas por vírgula)</span></Label>
              <Textarea value={imagesInput} onChange={(e) => setImagesInput(e.target.value)} rows={3} placeholder="https://exemplo.com/img1.jpg, https://exemplo.com/img2.jpg" className={cls.input} />
              {imagesInput && (
                <div className="flex gap-1 mt-2 flex-wrap">
                  {imagesInput.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 6).map((url, idx) => (
                    <div key={idx} className={`w-12 h-12 rounded-md ${cls.card} overflow-hidden`}>
                      <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-3"><Switch checked={form.isActive} onCheckedChange={(checked) => setForm({ ...form, isActive: checked })} /><Label className={`text-sm ${cls.label}`}>✅ Ativo</Label></div>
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
              Tem certeza que deseja remover este projeto? Esta ação não pode ser desfeita.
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