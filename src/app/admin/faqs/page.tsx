'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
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

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  order: number;
  isActive: boolean;
}

const emptyForm = {
  question: '',
  answer: '',
  order: 0,
  isActive: true,
};

export default function FAQsPage() {
  const [items, setItems] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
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
    } catch {
      toast.error('Erro ao carregar FAQs');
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

  function openEdit(item: FAQItem) {
    setEditingItem(item);
    setForm({
      question: item.question,
      answer: item.answer,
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
      const res = await fetch('/api/admin/faqs', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success(editingItem ? 'FAQ atualizada!' : 'FAQ criada!');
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
    if (!confirm('Remover esta FAQ?')) return;
    setDeleting(id);
    try {
      const res = await fetch('/api/admin/faqs', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        toast.success('FAQ removida!');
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

  async function toggleActive(item: FAQItem) {
    try {
      const res = await fetch('/api/admin/faqs', {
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
            FAQs
          </h2>
          <p className="text-gray-400 text-sm">Gerencie as perguntas frequentes</p>
        </div>
        <Button size="sm" onClick={openNew} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
          <Plus className="w-4 h-4 mr-1" /> Nova FAQ
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por pergunta ou resposta..."
          className="pl-9 bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
        />
      </div>

      {/* Accordion List */}
      {items.length === 0 ? (
        <p className="text-center text-gray-500 py-12">Nenhum item ainda</p>
      ) : (
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {items.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-xl bg-[#111] border border-[#ff8608]/10 overflow-hidden ${!item.isActive ? 'opacity-50' : ''}`}
              >
                <div className="p-4 flex items-start justify-between gap-3">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="flex-1 min-w-0 text-left"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`text-gray-500 transition-transform ${isExpanded ? 'rotate-90' : ''}`}>▶</span>
                      <h3 className="text-sm font-semibold text-white truncate">
                        {item.question || 'Sem pergunta'}
                      </h3>
                    </div>
                    {isExpanded && item.answer && (
                      <p className="text-xs text-gray-400 mt-2 leading-relaxed whitespace-pre-wrap">
                        {item.answer}
                      </p>
                    )}
                    {!isExpanded && item.answer && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-1">{item.answer}</p>
                    )}
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] text-gray-600">#{item.order}</span>
                    <Switch
                      checked={item.isActive}
                      onCheckedChange={() => toggleActive(item)}
                    />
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
            );
          })}
        </div>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-[#1a1a1a] border-gray-700 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingItem ? 'Editar FAQ' : 'Nova FAQ'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-300">Pergunta</Label>
              <Input
                value={form.question}
                onChange={(e) => setForm({ ...form, question: e.target.value })}
                placeholder="Pergunta frequente..."
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-300">Resposta</Label>
              <Textarea
                value={form.answer}
                onChange={(e) => setForm({ ...form, answer: e.target.value })}
                rows={5}
                placeholder="Resposta detalhada..."
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-300">Ordem</Label>
              <Input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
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
