'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2, ImageIcon, Video, Star } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminSearchBar } from '@/components/admin/AdminSearchBar';
import { AdminCard } from '@/components/admin/AdminCard';

interface GalleryItem {
  id: string;
  title: string;
  type: 'photo' | 'video';
  url: string;
  thumbnailUrl: string;
  caption: string;
  featured: boolean;
  order: number;
  isActive: boolean;
}

const emptyForm = {
  title: '',
  type: 'photo' as 'photo' | 'video',
  url: '',
  thumbnailUrl: '',
  caption: '',
  featured: false,
  order: 0,
  isActive: true,
};

export default function GaleriaPage() {
  const { cls } = useAdminTheme();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      const res = await fetch(`/api/admin/gallery?${params}`);
      const data = await res.json();
      setItems(data.items || []);
    } catch {
      toast.error('Erro ao carregar galeria');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  function openNew() {
    setEditingItem(null);
    setForm({ ...emptyForm, order: items.length });
    setDialogOpen(true);
  }

  function openEdit(item: GalleryItem) {
    setEditingItem(item);
    setForm({
      title: item.title,
      type: item.type,
      url: item.url,
      thumbnailUrl: item.thumbnailUrl,
      caption: item.caption,
      featured: item.featured,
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
      const res = await fetch('/api/admin/gallery', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success(editingItem ? 'Item atualizado!' : 'Item criado!');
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

  function confirmDelete(id: string) {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/admin/gallery?id=${deleteId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Item removido!');
        setDeleteDialogOpen(false);
        setDeleteId(null);
        load();
      } else {
        toast.error('Erro ao remover');
      }
    } catch {
      toast.error('Erro de conexão');
    }
  }

  async function toggleActive(item: GalleryItem) {
    try {
      const res = await fetch('/api/admin/gallery', {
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

  async function toggleFeatured(item: GalleryItem) {
    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, featured: !item.featured }),
      });
      if (res.ok) load();
      else toast.error('Erro ao alterar destaque');
    } catch {
      toast.error('Erro de conexão');
    }
  }

  const filtered = items.filter((item) => {
    if (typeFilter === 'all') return true;
    return item.type === typeFilter;
  });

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
        emoji="🖼️"
        title="GALERIA"
        subtitle="Gerencie fotos e vídeos da campanha"
        action={
          <Button onClick={openNew} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
            <Plus className="w-4 h-4 mr-2" />Novo Item
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <AdminSearchBar value={search} onChange={setSearch} placeholder="Buscar por título ou legenda..." />
        </div>
        <div className="flex gap-2">
          {['all', 'photo', 'video'].map((t) => (
            <Button
              key={t}
              variant="outline"
              size="sm"
              onClick={() => setTypeFilter(t)}
              className={
                typeFilter === t
                  ? 'bg-[#ff8608]/15 border-[#ff8608]/30 text-[#ff8608]'
                  : cls.btnOutline
              }
            >
              {t === 'all' ? 'Todos' : t === 'photo' ? 'Fotos' : 'Vídeos'}
            </Button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className={`${cls.emptyText} text-center py-12`}>Nenhum item ainda</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <AdminCard
              key={item.id}
              className={`${!item.isActive ? 'opacity-50' : ''} ${item.featured ? 'ring-1 ring-[#ff8608]/30' : ''}`}
            >
              <div className="relative aspect-video bg-[#0a0a0a] overflow-hidden">
                {item.type === 'photo' && item.thumbnailUrl ? (
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                ) : item.type === 'photo' && item.url ? (
                  <img
                    src={item.url}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    {item.type === 'video' ? (
                      <Video className={`w-10 h-10 ${cls.textMuted}`} />
                    ) : (
                      <ImageIcon className={`w-10 h-10 ${cls.textMuted}`} />
                    )}
                  </div>
                )}
                <div className="absolute top-2 left-2">
                  <Badge
                    variant="secondary"
                    className={`text-[10px] ${
                      item.type === 'photo'
                        ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                        : 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                    }`}
                  >
                    {item.type === 'photo' ? <ImageIcon className="w-3 h-3 mr-1" /> : <Video className="w-3 h-3 mr-1" />}
                    {item.type === 'photo' ? 'Foto' : 'Vídeo'}
                  </Badge>
                </div>
                <button
                  onClick={() => toggleFeatured(item)}
                  className={`absolute top-2 right-2 p-1 rounded-full transition-colors ${cls.hover}`}
                >
                  <Star
                    className={`w-4 h-4 ${item.featured ? 'fill-[#ff8608] text-[#ff8608]' : cls.textMuted}`}
                  />
                </button>
              </div>

              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className={`text-sm font-semibold ${cls.text} truncate flex-1`}>
                    {item.title || 'Sem título'}
                  </h3>
                  <Switch
                    checked={item.isActive}
                    onCheckedChange={() => toggleActive(item)}
                  />
                </div>
                {item.caption && (
                  <p className={`text-xs ${cls.textMuted} line-clamp-2`}>{item.caption}</p>
                )}
                <div className="flex items-center justify-between pt-1">
                  <span className={`text-[10px] ${cls.textMuted}`}>Ordem: {item.order}</span>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className={`h-8 w-8 ${cls.textMuted} ${cls.hover}`} onClick={() => openEdit(item)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => confirmDelete(item.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} max-w-lg max-h-[90vh] overflow-y-auto`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>{editingItem ? '✏️ Editar Item' : '🖼️ Novo Item da Galeria'}</DialogTitle>
            <DialogDescription className={cls.textMuted}>{editingItem ? 'Altere os dados do item.' : 'Preencha os dados do novo item.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div><Label className={cls.label}>Título</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Título do item" className={`mt-1.5 ${cls.input}`} /></div>
            <div><Label className={cls.label}>Tipo</Label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as 'photo' | 'video' })}
                className={`w-full border rounded-md px-3 py-2 text-sm focus:outline-none mt-1.5 ${cls.input}`}
              >
                <option value="photo">Foto</option>
                <option value="video">Vídeo</option>
              </select>
            </div>
            <div><Label className={cls.label}>URL</Label><Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." className={`mt-1.5 ${cls.input}`} /></div>
            <div><Label className={cls.label}>URL do Thumbnail</Label><Input value={form.thumbnailUrl} onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })} placeholder="https://... (opcional)" className={`mt-1.5 ${cls.input}`} /></div>
            <div><Label className={cls.label}>Legenda</Label><Input value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} placeholder="Legenda descritiva" className={`mt-1.5 ${cls.input}`} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className={cls.label}>Ordem</Label><Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} className={`mt-1.5 ${cls.input}`} /></div>
              <div className="flex items-center gap-3 pt-6"><Switch checked={form.featured} onCheckedChange={(checked) => setForm({ ...form, featured: checked })} /><Label className={`text-sm ${cls.label}`}>⭐ Destaque</Label></div>
            </div>
            <div className="flex items-center gap-3"><Switch checked={form.isActive} onCheckedChange={(checked) => setForm({ ...form, isActive: checked })} /><Label className={`text-sm ${cls.label}`}>✅ Ativo</Label></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} className={cls.btnOutline}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}{editingItem ? 'Atualizar' : 'Criar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} max-w-md`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>⚠️ Confirmar Exclusão</DialogTitle>
            <DialogDescription className={cls.textMuted}>Tem certeza que deseja excluir este item da galeria? Esta ação não pode ser desfeita.</DialogDescription>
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
