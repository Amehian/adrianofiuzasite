'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Edit, Loader2, Search, ExternalLink, GripVertical } from 'lucide-react';
import { toast } from 'sonner';

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon: string;
  label: string;
  order: number;
}

const emptyItem: Omit<SocialLink, 'id'> = {
  platform: '',
  url: '',
  icon: '',
  label: '',
  order: 0,
};

const platformDefaults: Record<string, { icon: string; label: string }> = {
  WhatsApp: { icon: '💬', label: 'WhatsApp' },
  Instagram: { icon: '📸', label: 'Instagram' },
  Facebook: { icon: '👥', label: 'Facebook' },
  'Twitter/X': { icon: '𝕏', label: 'Twitter/X' },
  YouTube: { icon: '▶️', label: 'YouTube' },
  TikTok: { icon: '🎵', label: 'TikTok' },
  Website: { icon: '🌐', label: 'Website' },
  Email: { icon: '📧', label: 'Email' },
};

export default function LinksPage() {
  const [items, setItems] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SocialLink | null>(null);
  const [form, setForm] = useState<Omit<SocialLink, 'id'>>(emptyItem);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/social-links');
      const data = await res.json();
      setItems(data.items || data.links || []);
    } catch {
      toast.error('Erro ao carregar links');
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

  function openEdit(item: SocialLink) {
    setEditingItem(item);
    setForm({
      platform: item.platform,
      url: item.url,
      icon: item.icon,
      label: item.label,
      order: item.order,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const url = editingItem
        ? `/api/admin/social-links?id=${editingItem.id}`
        : '/api/admin/social-links';
      const method = editingItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success(editingItem ? 'Link atualizado!' : 'Link criado!');
        setDialogOpen(false);
        load();
      } else {
        toast.error('Erro ao salvar link');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remover este link?')) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/social-links?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Link removido!');
        load();
      } else {
        toast.error('Erro ao remover link');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setDeleting(null);
    }
  }

  const filtered = items.filter(
    (l) =>
      l.platform.toLowerCase().includes(search.toLowerCase()) ||
      l.label.toLowerCase().includes(search.toLowerCase()) ||
      l.url.toLowerCase().includes(search.toLowerCase())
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
            LINKS SOCIAIS
          </h2>
          <p className="text-gray-400 text-sm">Gerencie os links e redes sociais</p>
        </div>
        <Button
          size="sm"
          onClick={openNew}
          className="bg-[#ff8608] hover:bg-[#e67600] text-white"
        >
          <Plus className="w-4 h-4 mr-1" /> Novo Link
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por plataforma, rótulo ou URL..."
          className="pl-9 bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="text-center text-gray-500 py-12">Nenhum link cadastrado</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <Card
              key={item.id}
              className="rounded-xl bg-[#111] border border-[#ff8608]/10 overflow-hidden"
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-lg bg-[#1a1a1a] flex items-center justify-center text-2xl shrink-0">
                    {item.icon || '🔗'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-white truncate">
                      {item.label || item.platform || 'Sem nome'}
                    </h3>
                    <p className="text-xs text-[#ff8608] mt-0.5">{item.platform}</p>
                    <p className="text-xs text-gray-500 mt-1 truncate">{item.url}</p>
                    <p className="text-xs text-gray-600 mt-1">Ordem: {item.order}</p>
                  </div>
                </div>
                <div className="flex justify-end gap-1 mt-3">
                  {item.url && (
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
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
        <DialogContent className="bg-[#1a1a1a] border-gray-700 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingItem ? 'Editar Link' : 'Novo Link'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label className="text-gray-300">Plataforma</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {Object.entries(platformDefaults).map(([name, defaults]) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        platform: name,
                        icon: defaults.icon,
                        label: defaults.label,
                      })
                    }
                    className={`px-2.5 py-1 rounded-md text-xs border transition-colors ${
                      form.platform === name
                        ? 'bg-[#ff8608]/20 border-[#ff8608]/40 text-[#ff8608]'
                        : 'bg-white/5 border-gray-700 text-gray-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {defaults.icon} {name}
                  </button>
                ))}
              </div>
              <Input
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value })}
                placeholder="Nome da plataforma"
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-gray-300">URL</Label>
              <Input
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://exemplo.com/perfil"
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-gray-300">Ícone (emoji)</Label>
                <Input
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  placeholder="💬"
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
              <Label className="text-gray-300">Rótulo</Label>
              <Input
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="Texto exibido no link"
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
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
