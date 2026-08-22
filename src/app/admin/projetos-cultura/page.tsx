'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Edit, Loader2, Search, ExternalLink, ImagePlus } from 'lucide-react';
import { toast } from 'sonner';

interface ProjectItem {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  igLink: string;
  credits: string;
  images: string[];
  order: number;
  active: boolean;
}

const emptyItem: Omit<ProjectItem, 'id'> = {
  title: '',
  description: '',
  category: '',
  icon: '',
  igLink: '',
  credits: '',
  images: [],
  order: 0,
  active: true,
};

function parseImages(val: unknown): string[] {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function stringifyImages(images: string[]): string {
  return JSON.stringify(images);
}

export default function ProjetosCulturaPage() {
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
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
      setItems(raw.map((item: ProjectItem) => ({
        ...item,
        images: parseImages(item.images),
      })));
    } catch {
      toast.error('Erro ao carregar projetos');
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
    setImagesInput('');
    setDialogOpen(true);
  }

  function openEdit(item: ProjectItem) {
    setEditingItem(item);
    setForm({
      title: item.title,
      description: item.description,
      category: item.category,
      icon: item.icon,
      igLink: item.igLink,
      credits: item.credits,
      images: item.images,
      order: item.order,
      active: item.active,
    });
    setImagesInput(item.images.join(', '));
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const parsedImages = imagesInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const payload = {
        ...form,
        images: parsedImages,
      };
      const url = editingItem
        ? `/api/admin/projects-culture?id=${editingItem.id}`
        : '/api/admin/projects-culture';
      const method = editingItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success(editingItem ? 'Projeto atualizado!' : 'Projeto criado!');
        setDialogOpen(false);
        load();
      } else {
        toast.error('Erro ao salvar projeto');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remover este projeto?')) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/projects-culture?id=${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.success('Projeto removido!');
        load();
      } else {
        toast.error('Erro ao remover projeto');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setDeleting(null);
    }
  }

  const filtered = items.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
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
          <h2 className="text-2xl font-bold text-white font-[family-name:var(--font-anton)] tracking-wide">
            PROJETOS & CULTURA
          </h2>
          <p className="text-gray-400 text-sm">
            Gerencie projetos culturais e iniciativas
          </p>
        </div>
        <Button
          size="sm"
          onClick={openNew}
          className="bg-[#ff8608] hover:bg-[#e67600] text-white"
        >
          <Plus className="w-4 h-4 mr-1" /> Novo Projeto
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por título ou categoria..."
          className="pl-9 bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
        />
      </div>

      {/* Card Grid */}
      {filtered.length === 0 ? (
        <p className="text-center text-gray-500 py-12">
          Nenhum projeto cadastrado
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <Card
              key={item.id}
              className="rounded-xl bg-[#111] border border-[#ff8608]/10 overflow-hidden"
            >
              {/* Thumbnails */}
              {item.images.length > 0 && (
                <div className="flex gap-1 p-2 pb-0 overflow-hidden">
                  {item.images.slice(0, 4).map((img, idx) => (
                    <div
                      key={idx}
                      className="w-16 h-16 rounded-md bg-[#1a1a1a] overflow-hidden shrink-0"
                    >
                      <img
                        src={img}
                        alt={`${item.title} ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  ))}
                  {item.images.length > 4 && (
                    <div className="w-16 h-16 rounded-md bg-[#1a1a1a] flex items-center justify-center text-xs text-gray-400 shrink-0">
                      +{item.images.length - 4}
                    </div>
                  )}
                </div>
              )}
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 flex-1 min-w-0">
                    {item.icon && (
                      <span className="text-2xl shrink-0">{item.icon}</span>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold text-white truncate">
                          {item.title || 'Sem título'}
                        </h3>
                        {!item.active && (
                          <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30" variant="outline">
                            Inativo
                          </Badge>
                        )}
                      </div>
                      {item.category && (
                        <p className="text-xs text-[#ff8608] mt-0.5">{item.category}</p>
                      )}
                      {item.description && (
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {item.description}
                        </p>
                      )}
                      {item.credits && (
                        <p className="text-xs text-gray-600 mt-1">
                          Créditos: {item.credits}
                        </p>
                      )}
                      <p className="text-xs text-gray-600 mt-0.5">Ordem: {item.order}</p>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-1 mt-3">
                  {item.igLink && (
                    <a href={item.igLink} target="_blank" rel="noopener noreferrer">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-gray-400 hover:text-white hover:bg-white/10"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </a>
                  )}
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
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-[#1a1a1a] border-gray-700 text-white max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingItem ? 'Editar Projeto' : 'Novo Projeto'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-gray-300">Ícone (emoji)</Label>
                <Input
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  placeholder="🎨"
                  className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-gray-300">Ordem</Label>
                <Input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                  placeholder="0"
                  className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-gray-300">Título</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Título do projeto"
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-gray-300">Descrição</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={4}
                placeholder="Descrição do projeto..."
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-gray-300">Categoria</Label>
                <Input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Ex: Música, Dança, Arte..."
                  className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-gray-300">Créditos</Label>
                <Input
                  value={form.credits}
                  onChange={(e) => setForm({ ...form, credits: e.target.value })}
                  placeholder="Créditos do projeto"
                  className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-gray-300">Link do Instagram</Label>
              <Input
                value={form.igLink}
                onChange={(e) => setForm({ ...form, igLink: e.target.value })}
                placeholder="https://instagram.com/..."
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-gray-300">
                Imagens{' '}
                <span className="text-gray-500 font-normal">
                  (URLs separadas por vírgula)
                </span>
              </Label>
              <Textarea
                value={imagesInput}
                onChange={(e) => setImagesInput(e.target.value)}
                rows={3}
                placeholder="https://exemplo.com/img1.jpg, https://exemplo.com/img2.jpg"
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
              {imagesInput && (
                <div className="flex gap-1 mt-2 flex-wrap">
                  {imagesInput
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .slice(0, 6)
                    .map((url, idx) => (
                      <div
                        key={idx}
                        className="w-12 h-12 rounded-md bg-[#1a1a1a] overflow-hidden"
                      >
                        <img
                          src={url}
                          alt={`Preview ${idx + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.active}
                onCheckedChange={(checked) =>
                  setForm({ ...form, active: checked })
                }
              />
              <Label className="text-gray-300">Ativo</Label>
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
