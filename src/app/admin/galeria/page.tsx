'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2, Search, ImageIcon, Video, Star } from 'lucide-react';
import { toast } from 'sonner';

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
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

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

  useEffect(() => {
    load();
  }, [load]);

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

  async function handleDelete(id: string) {
    if (!confirm('Remover este item da galeria?')) return;
    setDeleting(id);
    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        toast.success('Item removido!');
        load();
      } else {
        toast.error('Erro ao remover');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setDeleting(null);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-[family-name:var(--font-anton)] tracking-wide">
            GALERIA
          </h2>
          <p className="text-gray-400 text-sm">Gerencie fotos e vídeos da campanha</p>
        </div>
        <Button size="sm" onClick={openNew} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
          <Plus className="w-4 h-4 mr-1" /> Novo Item
        </Button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por título ou legenda..."
            className="pl-9 bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
          />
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
                  : 'border-gray-700 bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
              }
            >
              {t === 'all' ? 'Todos' : t === 'photo' ? 'Fotos' : 'Vídeos'}
            </Button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="text-center text-gray-500 py-12">Nenhum item ainda</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl bg-[#111] border overflow-hidden transition-all ${
                item.featured ? 'border-[#ff8608]/40 shadow-[0_0_15px_rgba(255,134,8,0.1)]' : 'border-[#ff8608]/10'
              } ${!item.isActive ? 'opacity-50' : ''}`}
            >
              {/* Thumbnail */}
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
                      <Video className="w-10 h-10 text-gray-600" />
                    ) : (
                      <ImageIcon className="w-10 h-10 text-gray-600" />
                    )}
                  </div>
                )}
                {/* Type Badge */}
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
                {/* Featured star */}
                <button
                  onClick={() => toggleFeatured(item)}
                  className="absolute top-2 right-2 p-1 rounded-full transition-colors hover:bg-white/10"
                >
                  <Star
                    className={`w-4 h-4 ${item.featured ? 'fill-[#ff8608] text-[#ff8608]' : 'text-gray-500'}`}
                  />
                </button>
              </div>

              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white truncate flex-1">
                    {item.title || 'Sem título'}
                  </h3>
                  <Switch
                    checked={item.isActive}
                    onCheckedChange={() => toggleActive(item)}
                  />
                </div>
                {item.caption && (
                  <p className="text-xs text-gray-500 line-clamp-2">{item.caption}</p>
                )}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-gray-600">Ordem: {item.order}</span>
                  <div className="flex gap-1">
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
                      {deleting === item.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-[#1a1a1a] border-gray-700 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingItem ? 'Editar Item' : 'Novo Item da Galeria'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-300">Título</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Título do item"
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-300">Tipo</Label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as 'photo' | 'video' })}
                className="w-full border border-gray-700 rounded-md px-3 py-2 text-sm bg-[#111] text-white focus:border-[#ff8608] focus:outline-none"
              >
                <option value="photo" className="bg-[#111]">Foto</option>
                <option value="video" className="bg-[#111]">Vídeo</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-300">URL</Label>
              <Input
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://..."
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-300">URL do Thumbnail</Label>
              <Input
                value={form.thumbnailUrl}
                onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                placeholder="https://... (opcional)"
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-300">Legenda</Label>
              <Input
                value={form.caption}
                onChange={(e) => setForm({ ...form, caption: e.target.value })}
                placeholder="Legenda descritiva"
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-sm font-medium text-gray-300">Ordem</Label>
                <Input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                  className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
                />
              </div>
              <div className="flex items-center gap-3 pt-6">
                <Switch
                  checked={form.featured}
                  onCheckedChange={(checked) => setForm({ ...form, featured: checked })}
                />
                <Label className="text-sm text-gray-300">Destaque</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="border-gray-700 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white"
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
