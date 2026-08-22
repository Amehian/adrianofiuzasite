'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Upload, Trash2, Loader2, Image as ImageIcon, Video, Music, File } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminCard } from '@/components/admin/AdminCard';

interface MediaItem {
  id: string;
  filename: string;
  url: string;
  type: string;
  size: number;
  alt: string | null;
  folder: string;
  createdAt: string;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function TypeIcon({ type }: { type: string }) {
  if (type === 'image') return <ImageIcon className="w-8 h-8 text-[#ff8608]" />;
  if (type === 'video') return <Video className="w-8 h-8 text-[#ff8608]/70" />;
  if (type === 'audio') return <Music className="w-8 h-8 text-[#628706]" />;
  return <File className="w-8 h-8 text-gray-500" />;
}

const typeFilters = ['all', 'image', 'video', 'audio'] as const;

export default function MidiaPage() {
  const { cls } = useAdminTheme();
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dragOver, setDragOver] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams(typeFilter !== 'all' ? { type: typeFilter } : {});
      const res = await fetch(`/api/admin/media?${params}`);
      const data = await res.json();
      setMedia(data.media || []);
    } catch {
      toast.error('Erro ao carregar mídia');
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => { load(); }, [load]);

  async function uploadFile(file: File) {
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      await fetch('/api/admin/media', { method: 'POST', body: form });
      toast.success(`Arquivo enviado: ${file.name}`);
      load();
    } catch {
      toast.error('Erro ao enviar arquivo');
    } finally {
      setUploading(false);
    }
  }

  async function handleFiles(files: FileList | null) {
    if (!files) return;
    for (const f of Array.from(files)) {
      await uploadFile(f);
    }
  }

  function confirmDelete(id: string) {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  }

  async function handleDelete() {
    if (!deletingId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/media?id=${deletingId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Arquivo removido!');
        load();
      } else {
        toast.error('Erro ao remover arquivo');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="📁"
        title="MÍDIA"
        subtitle="Gerencie imagens, vídeos e áudios"
      />

      {/* Upload Zone */}
      <AdminCard>
        <div
          className={`p-8 text-center transition-all duration-200 ${
            dragOver ? 'border-2 border-dashed border-[#ff8608] bg-[#ff8608]/5' : 'border-2 border-dashed hover:border-[#ff8608]/20'
          } rounded-xl`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
        >
          <Upload className={`w-10 h-10 mx-auto mb-3 ${dragOver ? 'text-[#ff8608]' : cls.textMuted}`} />
          <p className={`text-sm ${cls.textSecondary} mb-2`}>Arraste arquivos aqui ou</p>
          <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading} className={cls.btnOutline}>
            {uploading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Upload className="w-4 h-4 mr-1" />}
            Selecionar Arquivo
          </Button>
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            multiple
            accept="image/*,video/*,audio/*"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      </AdminCard>

      {/* Type Filter */}
      <div className="flex gap-2">
        {typeFilters.map((t) => (
          <Button
            key={t}
            variant={typeFilter === t ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTypeFilter(t)}
            className={typeFilter === t ? 'bg-[#ff8608] hover:bg-[#e67600] text-white' : cls.btnOutline}
          >
            {t === 'all' ? 'Todos' : t === 'image' ? 'Imagens' : t === 'video' ? 'Vídeos' : 'Áudios'}
          </Button>
        ))}
        <Badge variant="secondary" className={`${cls.badge} ml-auto`}>{media.length} arquivos</Badge>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-40"><Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" /></div>
      ) : media.length === 0 ? (
        <p className={`${cls.emptyText} text-center py-12`}>Nenhum arquivo enviado ainda</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {media.map((item) => (
            <AdminCard key={item.id} className="group relative">
              <div className="aspect-square flex items-center justify-center overflow-hidden"> 
                {item.type === 'image' ? (
                  <img src={item.url} alt={item.alt || item.filename} className="w-full h-full object-cover" />
                ) : (
                  <TypeIcon type={item.type} />
                )}
              </div>
              <div className="p-2">
                <p className={`text-xs font-medium ${cls.label} truncate`} title={item.filename}>{item.filename}</p>
                <p className={`text-[11px] ${cls.textMuted}`}>{formatSize(item.size)}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-1 right-1 h-7 w-7 bg-red-500/80 hover:bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
                onClick={() => confirmDelete(item.id)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </AdminCard>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} ${cls.text} max-w-sm`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>Confirmar exclusão</DialogTitle>
            <DialogDescription className={cls.textMuted}>
              Tem certeza que deseja remover este arquivo? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className={cls.btnOutline}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting} className="bg-red-600 hover:bg-red-700 text-white">
              {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}Remover
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
