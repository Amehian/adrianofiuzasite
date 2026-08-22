'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2, Search } from 'lucide-react';
import { toast } from 'sonner';

interface NewsItem {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  date: string;
  order: number;
  active: boolean;
}

const emptyItem: Omit<NewsItem, 'id'> = {
  title: '',
  content: '',
  imageUrl: '',
  date: '',
  order: 0,
  active: true,
};

export default function NoticiasPage() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null);
  const [form, setForm] = useState<Omit<NewsItem, 'id'>>(emptyItem);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/news');
      const data = await res.json();
      setItems(data.news || []);
    } catch {
      toast.error('Erro ao carregar notícias');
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
    setDialogOpen(true);
  }

  function openEdit(item: NewsItem) {
    setEditingItem(item);
    setForm({
      title: item.title,
      content: item.content,
      imageUrl: item.imageUrl,
      date: item.date,
      order: item.order,
      active: item.active,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const url = editingItem
        ? `/api/admin/news?id=${editingItem.id}`
        : '/api/admin/news';
      const method = editingItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success(editingItem ? 'Notícia atualizada!' : 'Notícia criada!');
        setDialogOpen(false);
        load();
      } else {
        toast.error('Erro ao salvar notícia');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remover esta notícia?')) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/news?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Notícia removida!');
        load();
      } else {
        toast.error('Erro ao remover notícia');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setDeleting(null);
    }
  }

  async function toggleActive(item: NewsItem) {
    try {
      const res = await fetch(`/api/admin/news?id=${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, active: !item.active }),
      });
      if (res.ok) {
        load();
      } else {
        toast.error('Erro ao alterar status');
      }
    } catch {
      toast.error('Erro de conexão');
    }
  }

  const filtered = items.filter((n) =>
    n.title.toLowerCase().includes(search.toLowerCase())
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
            NOTÍCIAS
          </h2>
          <p className="text-gray-400 text-sm">Gerencie as notícias da campanha</p>
        </div>
        <Button
          size="sm"
          onClick={openNew}
          className="bg-[#ff8608] hover:bg-[#e67600] text-white"
        >
          <Plus className="w-4 h-4 mr-1" /> Nova Notícia
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por título..."
          className="pl-9 bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
        />
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <p className="text-center text-gray-500 py-12">Nenhum item ainda</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-[#111] border border-[#ff8608]/10 overflow-hidden"
            >
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-36 object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-white truncate">
                      {item.title || 'Sem título'}
                    </h3>
                    {item.date && (
                      <p className="text-xs text-[#ff8608] mt-0.5">{item.date}</p>
                    )}
                    {item.content && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {item.content}
                      </p>
                    )}
                    <p className="text-xs text-gray-600 mt-1">Ordem: {item.order}</p>
                  </div>
                  <Switch
                    checked={item.active}
                    onCheckedChange={() => toggleActive(item)}
                  />
                </div>
                <div className="flex justify-end gap-1 mt-3">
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
              {editingItem ? 'Editar Notícia' : 'Nova Notícia'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Título</label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Título da notícia"
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Conteúdo</label>
              <Textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={5}
                placeholder="Conteúdo da notícia..."
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">URL da Imagem</label>
              <Input
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://exemplo.com/imagem.jpg"
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-300">Data</label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-300">Ordem</label>
                <Input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                  placeholder="0"
                  className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.active}
                onCheckedChange={(checked) => setForm({ ...form, active: checked })}
              />
              <label className="text-sm text-gray-300">Ativo</label>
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
