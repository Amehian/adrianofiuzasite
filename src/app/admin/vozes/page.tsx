'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Loader2, Plus, Pencil, Trash2, MessageCircle, UserCircle } from 'lucide-react';

interface VoiceItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  photoUrl: string;
  order: number;
}

const emptyItem: Omit<VoiceItem, 'id'> = {
  name: '',
  role: '',
  quote: '',
  photoUrl: '',
  order: 0,
};

export default function VozesPage() {
  const [items, setItems] = useState<VoiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<(Omit<VoiceItem, 'id'> & { id?: string }) | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<VoiceItem, 'id'>>(emptyItem);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/supporters/voices');
      if (res.ok) {
        const json = await res.json();
        setItems(Array.isArray(json) ? json : json.voices || []);
      }
    } catch (err) {
      console.error('Failed to load voices:', err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateDialog = () => {
    setEditingItem(null);
    setForm(emptyItem);
    setDialogOpen(true);
  };

  const openEditDialog = (item: VoiceItem) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      role: item.role,
      quote: item.quote,
      photoUrl: item.photoUrl,
      order: item.order,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const isEditing = !!editingItem?.id;
      const method = isEditing ? 'PUT' : 'POST';
      const body = isEditing ? { ...form, id: editingItem.id } : form;

      const res = await fetch('/api/admin/supporters/voices', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        alert(isEditing ? 'Depoimento atualizado com sucesso!' : 'Depoimento criado com sucesso!');
        setDialogOpen(false);
        loadItems();
      } else {
        alert('Erro ao salvar depoimento.');
      }
    } catch (err) {
      console.error('Failed to save voice:', err);
      alert('Erro ao salvar depoimento.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (id: string) => {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/admin/supporters/voices?id=${deleteId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        alert('Depoimento excluído com sucesso!');
        setDeleteDialogOpen(false);
        setDeleteId(null);
        loadItems();
      } else {
        alert('Erro ao excluir depoimento.');
      }
    } catch (err) {
      console.error('Failed to delete voice:', err);
      alert('Erro ao excluir depoimento.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-wide flex items-center gap-3">
              <MessageCircleQuote className="w-7 h-7 text-[#ff8608]" />
              Vozes de Apoio
            </h1>
            <p className="text-gray-400 mt-1">Gerencie os depoimentos de apoiadores</p>
          </div>
          <Button
            onClick={openCreateDialog}
            className="bg-[#ff8608] hover:bg-[#e67600] text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Depoimento
          </Button>
        </div>

        {/* Voices List */}
        {items.length === 0 ? (
          <Card className="bg-[#111] border border-[#ff8608]/10">
            <CardContent className="p-12 text-center">
              <MessageCircleQuote className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Nenhum depoimento cadastrado.</p>
              <p className="text-gray-500 text-sm mt-1">Clique em &quot;Adicionar Depoimento&quot; para começar.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[calc(100vh-240px)] overflow-y-auto">
            {items
              .sort((a, b) => a.order - b.order)
              .map((item) => (
                <Card key={item.id} className="bg-[#111] border border-[#ff8608]/10 overflow-hidden">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-[#1a1a1a] border border-gray-700 flex-shrink-0 overflow-hidden">
                        {item.photoUrl ? (
                          <img
                            src={item.photoUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <UserCircle className="w-8 h-8 text-gray-700" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-medium truncate">{item.name}</h3>
                        <p className="text-[#ff8608] text-sm">{item.role}</p>
                      </div>
                      <Badge className="bg-white/5 text-gray-400 border-gray-700 flex-shrink-0">
                        #{item.order}
                      </Badge>
                    </div>
                    <blockquote className="text-gray-300 text-sm italic border-l-2 border-[#ff8608]/40 pl-3 line-clamp-4">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(item)}
                        className="text-gray-400 hover:text-white hover:bg-white/10"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => confirmDelete(item.id)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        )}

        {/* Create/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="bg-[#111] border border-[#ff8608]/10 max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-white">
                {editingItem ? 'Editar Depoimento' : 'Novo Depoimento'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div>
                <Label className="text-gray-400">Nome</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Nome do apoiador"
                  className="mt-1.5 bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
                />
              </div>
              <div>
                <Label className="text-gray-400">Cargo/Função</Label>
                <Input
                  value={form.role}
                  onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
                  placeholder="Ex: Líder comunitário, Empresário..."
                  className="mt-1.5 bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
                />
              </div>
              <div>
                <Label className="text-gray-400">Depoimento</Label>
                <Textarea
                  value={form.quote}
                  onChange={(e) => setForm((prev) => ({ ...prev, quote: e.target.value }))}
                  placeholder="Escreva o depoimento do apoiador..."
                  rows={5}
                  className="mt-1.5 bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608] resize-none"
                />
              </div>
              <div>
                <Label className="text-gray-400">URL da Foto</Label>
                <Input
                  value={form.photoUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, photoUrl: e.target.value }))}
                  placeholder="https://exemplo.com/foto.jpg"
                  className="mt-1.5 bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
                />
              </div>
              <div>
                <Label className="text-gray-400">Ordem</Label>
                <Input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm((prev) => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
                  placeholder="0"
                  className="mt-1.5 bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="border-gray-700 bg-white/5 text-gray-300 hover:bg-white/10"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving || !form.name || !form.quote}
                className="bg-[#ff8608] hover:bg-[#e67600] text-white"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {saving ? 'Salvando...' : 'Salvar'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent className="bg-[#111] border border-[#ff8608]/10 max-w-md">
            <DialogHeader>
              <DialogTitle className="text-white">Confirmar Exclusão</DialogTitle>
            </DialogHeader>
            <p className="text-gray-300">Tem certeza que deseja excluir este depoimento? Esta ação não pode ser desfeita.</p>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDeleteDialogOpen(false)}
                className="border-gray-700 bg-white/5 text-gray-300 hover:bg-white/10"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleDelete}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Excluir
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
