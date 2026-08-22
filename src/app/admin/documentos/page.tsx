'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2, Download, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminSearchBar } from '@/components/admin/AdminSearchBar';
import { AdminCard } from '@/components/admin/AdminCard';

interface DocumentItem {
  id: string; title: string; description: string; fileUrl: string; category: string; order: number; isActive: boolean;
}

const emptyForm = { title: '', description: '', fileUrl: '', category: 'geral', order: 0, isActive: true };

export default function DocumentosPage() {
  const { cls } = useAdminTheme();
  const [items, setItems] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<DocumentItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      const res = await fetch(`/api/admin/documents?${params}`);
      const data = await res.json();
      setItems(data.documents || []);
    } catch { toast.error('Erro ao carregar documentos'); } finally { setLoading(false); }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  function openNew() { setEditingItem(null); setForm({ ...emptyForm, order: items.length }); setDialogOpen(true); }
  function openEdit(item: DocumentItem) {
    setEditingItem(item);
    setForm({ title: item.title, description: item.description, fileUrl: item.fileUrl, category: item.category, order: item.order, isActive: item.isActive });
    setDialogOpen(true);
  }

  function confirmDelete(id: string) {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  }

  function handleFileUpload() {
    fileRef.current?.click();
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadProgress(0);
    try {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/admin/upload');
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable) setUploadProgress(Math.round((ev.loaded / ev.total) * 100));
      };
      const result = await new Promise<{ url: string; filename: string; size: number; type: string }>((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try { resolve(JSON.parse(xhr.responseText)); } catch { reject(new Error('Invalid response')); }
          } else { reject(new Error('Upload failed')); }
        };
        xhr.onerror = () => reject(new Error('Network error'));
        const fd = new FormData();
        fd.append('file', file);
        xhr.send(fd);
      });
      setForm((prev) => ({ ...prev, fileUrl: result.url }));
      toast.success(`Arquivo enviado: ${result.filename}`);
    } catch { toast.error('Erro ao enviar arquivo'); } finally { setUploading(false); setUploadProgress(0); if (fileRef.current) fileRef.current.value = ''; }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const method = editingItem ? 'PUT' : 'POST';
      const body = editingItem ? { ...form, id: editingItem.id } : form;
      const res = await fetch('/api/admin/documents', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.ok) { toast.success(editingItem ? '✅ Documento atualizado!' : '✅ Documento criado!'); setDialogOpen(false); load(); }
      else { const data = await res.json(); toast.error(data.error || 'Erro ao salvar'); }
    } catch { toast.error('Erro de conexão'); } finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!deletingId) return;
    setDeleting(deletingId);
    try {
      const res = await fetch('/api/admin/documents', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: deletingId }) });
      if (res.ok) { toast.success('🗑️ Documento removido!'); load(); } else toast.error('Erro ao remover');
    } catch { toast.error('Erro de conexão'); } finally { setDeleting(null); setDeleteDialogOpen(false); setDeletingId(null); }
  }

  async function toggleActive(item: DocumentItem) {
    try {
      const res = await fetch('/api/admin/documents', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: item.id, isActive: !item.isActive }) });
      if (res.ok) load(); else toast.error('Erro ao alterar status');
    } catch { toast.error('Erro de conexão'); }
  }

  if (loading) return (<div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" /></div>);

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="📄"
        title="DOCUMENTOS"
        subtitle="Gerencie os documentos da campanha"
        action={
          <Button size="sm" onClick={openNew} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
            <Plus className="w-4 h-4 mr-1" /> ➕ Novo Documento
          </Button>
        }
      />

      <AdminSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Buscar por título, descrição ou categoria..."
      />

      {items.length === 0 ? (
        <p className={`${cls.emptyText} text-center py-12`}>📭 Nenhum documento ainda</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <AdminCard key={item.id} className={!item.isActive ? 'opacity-50' : ''}>
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className={`text-sm font-semibold ${cls.text} truncate`}>{item.title || 'Sem título'}</h3>
                    <Badge variant="secondary" className={`${cls.badge} text-[10px]`}>📂 {item.category || 'geral'}</Badge>
                  </div>
                  {item.description && <p className={`text-xs ${cls.textMuted} line-clamp-1`}>{item.description}</p>}
                  <span className={`text-[10px] ${cls.textMuted}`}>🔢 Ordem: {item.order}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.fileUrl && (
                    <a href={item.fileUrl} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-[#ff8608] hover:bg-[#ff8608]/10 transition-colors" title="Baixar documento">
                      <Download className="w-4 h-4" />
                    </a>
                  )}
                  <Switch checked={item.isActive} onCheckedChange={() => toggleActive(item)} />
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
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} ${cls.text} max-w-lg`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>{editingItem ? '✏️ Editar Documento' : '📄 Novo Documento'}</DialogTitle>
            <DialogDescription className={cls.textMuted}>{editingItem ? 'Altere os dados do documento.' : 'Preencha os dados do novo documento.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>📝 Título</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Título do documento" className={cls.input} /></div>
            <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>📄 Descrição</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Descrição do documento..." className={cls.input} /></div>
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>📎 URL do Arquivo</Label>
              <div className="flex gap-2">
                <Input value={form.fileUrl} onChange={(e) => setForm({ ...form, fileUrl: e.target.value })} placeholder="https://..." className={`flex-1 ${cls.input}`} />
                <Button type="button" variant="outline" size="icon" className={`shrink-0 ${cls.btnOutline}`} onClick={handleFileUpload} disabled={uploading}>
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                </Button>
              </div>
              <input ref={fileRef} type="file" className="hidden" onChange={onFileChange} />
              {uploading && uploadProgress > 0 && (
                <div className="w-full h-1.5 rounded-full overflow-hidden mt-1">
                  <div className="h-full bg-[#ff8608] transition-all duration-300 rounded-full" style={{ width: `${uploadProgress}%` }} />
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>📂 Categoria</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="geral" className={cls.input} /></div>
              <div className="space-y-1"><Label className={`text-sm font-medium ${cls.label}`}>🔢 Ordem</Label><Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} className={cls.input} /></div>
            </div>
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
              Tem certeza que deseja remover este documento? Esta ação não pode ser desfeita.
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