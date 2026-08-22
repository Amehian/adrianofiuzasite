'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, Trash2, Loader2, Image as ImageIcon, Video, Music, File } from 'lucide-react';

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
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams(typeFilter !== 'all' ? { type: typeFilter } : {});
      const res = await fetch(`/api/admin/media?${params}`);
      const data = await res.json();
      setMedia(data.media || []);
    } catch (e) {
      console.error(e);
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
      load();
    } catch (e) {
      console.error(e);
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

  async function deleteMedia(id: string) {
    if (!confirm('Remover este arquivo?')) return;
    try {
      await fetch(`/api/admin/media?id=${id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <div>
        <h2 className="text-2xl font-bold text-white font-[family-name:var(--font-anton)] tracking-wide">MÍDIA</h2>
        <p className="text-gray-400 text-sm">Gerencie imagens, vídeos e áudios</p>
      </div>

      {/* Upload Zone */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
          dragOver ? 'border-[#ff8608] bg-[#ff8608]/5' : 'border-[#ff8608]/10 hover:border-[#ff8608]/20'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
      >
        <Upload className={`w-10 h-10 mx-auto mb-3 ${dragOver ? 'text-[#ff8608]' : 'text-gray-500'}`} />
        <p className="text-sm text-gray-400 mb-2">Arraste arquivos aqui ou</p>
        <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading} className="border-gray-700 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white">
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

      {/* Type Filter */}
      <div className="flex gap-2">
        {typeFilters.map((t) => (
          <Button
            key={t}
            variant={typeFilter === t ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTypeFilter(t)}
            className={typeFilter === t ? 'bg-[#ff8608] hover:bg-[#e67600] text-white' : 'border-gray-700 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white'}
          >
            {t === 'all' ? 'Todos' : t === 'image' ? 'Imagens' : t === 'video' ? 'Vídeos' : 'Áudios'}
          </Button>
        ))}
        <Badge variant="secondary" className="ml-auto bg-[#ff8608]/15 text-[#ff8608] border-[#ff8608]/20">{media.length} arquivos</Badge>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-40"><Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" /></div>
      ) : media.length === 0 ? (
        <p className="text-center text-gray-500 py-12">Nenhum arquivo enviado ainda</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {media.map((item) => (
            <div key={item.id} className="rounded-xl bg-[#111] border border-[#ff8608]/10 overflow-hidden group relative">
              <div className="aspect-square bg-[#1a1a1a] flex items-center justify-center">
                {item.type === 'image' ? (
                  <img src={item.url} alt={item.alt || item.filename} className="w-full h-full object-cover" />
                ) : (
                  <TypeIcon type={item.type} />
                )}
              </div>
              <div className="p-2">
                <p className="text-xs font-medium text-gray-300 truncate" title={item.filename}>{item.filename}</p>
                <p className="text-[11px] text-gray-500">{formatSize(item.size)}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-1 right-1 h-7 w-7 bg-red-500/80 hover:bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
                onClick={() => deleteMedia(item.id)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
