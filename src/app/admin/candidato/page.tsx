'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Save, Loader2, Upload, Camera, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';

interface CandidateData {
  name: string;
  photoUrl: string;
  bannerUrl: string;
  description: string;
  info: { partido: string; numero: string; cargo: string; uf: string; slogan: string };
}

const defaultInfo = { partido: '', numero: '', cargo: '', uf: '', slogan: '' };

export default function CandidatoPage() {
  const { cls } = useAdminTheme();
  const [data, setData] = useState<CandidateData>({ name: '', photoUrl: '', bannerUrl: '', description: '', info: { ...defaultInfo } });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/candidate');
      const resData = await res.json();
      const c = resData.candidate;
      if (c) {
        const info = typeof c.info === 'string' ? JSON.parse(c.info || '{}') : (c.info || {});
        setData({
          name: c.name || '',
          photoUrl: c.photoUrl || '',
          bannerUrl: c.bannerUrl || '',
          description: c.description || '',
          info: { ...defaultInfo, ...info },
        });
      }
    } catch {
      toast.error('Erro ao carregar dados do candidato');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function updateInfo(field: string, value: string) {
    setData((prev) => ({ ...prev, info: { ...prev.info, [field]: value } }));
  }

  async function uploadFile(file: File, field: 'photoUrl' | 'bannerUrl') {
    setUploading(field);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', field === 'photoUrl' ? 'candidate' : 'banners');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      if (res.ok) {
        const { url } = await res.json();
        setData((prev) => ({ ...prev, [field]: url }));
        toast.success(`${field === 'photoUrl' ? '📸 Foto' : '🏴 Banner'} enviado com sucesso!`);
      } else {
        toast.error('Erro ao enviar arquivo');
      }
    } catch {
      toast.error('Erro de conexão ao enviar');
    } finally {
      setUploading(null);
    }
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/candidate', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast.success('✅ Dados do candidato salvos com sucesso!');
      } else {
        toast.error('Erro ao salvar dados do candidato');
      }
    } catch {
      toast.error('Erro de conexão ao salvar');
    } finally {
      setSaving(false);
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className={`text-2xl font-bold ${cls.headerTitle}`}>👤 CANDIDATO</h2>
          <p className={`${cls.headerSub} text-sm`}>Gerencie o perfil do candidato</p>
        </div>
        <Button size="sm" onClick={save} disabled={saving} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
          💾 Salvar
        </Button>
      </div>

      {/* Banner */}
      <div className={`rounded-xl ${cls.card} border ${cls.cardBorder} overflow-hidden`}>
        <div className="p-5 pb-3">
          <h3 className={`text-base font-semibold ${cls.text}`}>🏴 Banner Oficial</h3>
          <p className={`${cls.textMuted} text-xs mt-0.5`}>Upload ou URL do banner de campanha</p>
        </div>
        <div className="px-5 pb-5 space-y-3">
          <div className={`flex gap-2 items-center`}>
            <Input
              value={data.bannerUrl}
              onChange={(e) => setData((p) => ({ ...p, bannerUrl: e.target.value }))}
              placeholder="https://exemplo.com/banner.jpg"
              className={`flex-1 ${cls.input}`}
            />
            <input ref={bannerRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f, 'bannerUrl'); }} />
            <Button variant="outline" size="icon" onClick={() => bannerRef.current?.click()} disabled={uploading === 'bannerUrl'} className={`${cls.btnOutline}`}>
              {uploading === 'bannerUrl' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            </Button>
          </div>
          {data.bannerUrl && (
            <div className="relative rounded-lg overflow-hidden group">
              <img src={data.bannerUrl} alt="Banner" className="w-full h-40 object-cover rounded-lg" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <ImageIcon className="w-8 h-8 text-white" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Photo + Name */}
      <div className={`rounded-xl ${cls.card} border ${cls.cardBorder} overflow-hidden`}>
        <div className="p-5 pb-3">
          <h3 className={`text-base font-semibold ${cls.text}`}>📝 Dados Pessoais</h3>
          <p className={`${cls.textMuted} text-xs mt-0.5`}>Nome e foto do candidato</p>
        </div>
        <div className="px-5 pb-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <div className="flex-1 space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>🏷️ Nome do Candidato</Label>
              <Input
                value={data.name}
                onChange={(e) => setData((p) => ({ ...p, name: e.target.value }))}
                placeholder="Nome completo"
                className={cls.input}
              />
            </div>
            <div className="flex flex-col items-center gap-2">
              {data.photoUrl ? (
                <div className="relative group cursor-pointer" onClick={() => photoRef.current?.click()}>
                  <img src={data.photoUrl} alt="Foto" className="w-20 h-20 rounded-full object-cover border-2 border-[#ff8608]/50" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  <div className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera className="w-5 h-5 text-white" />
                  </div>
                </div>
              ) : (
                <Button variant="outline" className={`h-20 w-20 rounded-full ${cls.btnOutline}`} onClick={() => photoRef.current?.click()}>
                  {uploading === 'photoUrl' ? <Loader2 className="w-6 h-6 animate-spin" /> : <Camera className="w-6 h-6" />}
                </Button>
              )}
              <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f, 'photoUrl'); }} />
              <span className={`text-[10px] ${cls.textMuted}`}>📷 Clique para trocar</span>
            </div>
          </div>
          <div className="space-y-1">
            <Label className={`text-sm font-medium ${cls.label}`}>📸 URL da Foto</Label>
            <Input
              value={data.photoUrl}
              onChange={(e) => setData((p) => ({ ...p, photoUrl: e.target.value }))}
              placeholder="https://exemplo.com/foto.jpg"
              className={cls.input}
            />
          </div>
          <div className="space-y-1">
            <Label className={`text-sm font-medium ${cls.label}`}>📖 Descrição</Label>
            <Textarea
              value={data.description}
              onChange={(e) => setData((p) => ({ ...p, description: e.target.value }))}
              rows={4}
              placeholder="Descrição do candidato..."
              className={cls.input}
            />
          </div>
        </div>
      </div>

      {/* Info */}
      <div className={`rounded-xl ${cls.card} border ${cls.cardBorder} overflow-hidden`}>
        <div className="p-5 pb-3">
          <h3 className={`text-base font-semibold ${cls.text}`}>🗳️ Informações Eleitorais</h3>
          <p className={`${cls.textMuted} text-xs mt-0.5`}>Dados eleitorais e partido</p>
        </div>
        <div className="px-5 pb-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>🏛️ Partido</Label>
              <Input value={data.info.partido} onChange={(e) => updateInfo('partido', e.target.value)} placeholder="Ex: PSOL" className={cls.input} />
            </div>
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>🔢 Número</Label>
              <Input value={data.info.numero} onChange={(e) => updateInfo('numero', e.target.value)} placeholder="Ex: 5001" className={cls.input} />
            </div>
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>💼 Cargo</Label>
              <Input value={data.info.cargo} onChange={(e) => updateInfo('cargo', e.target.value)} placeholder="Ex: Deputado Federal" className={cls.input} />
            </div>
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>📍 UF</Label>
              <Input value={data.info.uf} onChange={(e) => updateInfo('uf', e.target.value)} placeholder="Ex: DF" className={cls.input} />
            </div>
          </div>
          <div className="space-y-1">
            <Label className={`text-sm font-medium ${cls.label}`}>📣 Slogan</Label>
            <Input value={data.info.slogan} onChange={(e) => updateInfo('slogan', e.target.value)} placeholder="Slogan de campanha" className={cls.input} />
          </div>
        </div>
      </div>
    </div>
  );
}
