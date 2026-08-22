'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Save, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface CandidateData {
  nome: string;
  foto: string;
  banner: string;
  descricao: string;
  partido: string;
  numero: string;
  cargo: string;
  uf: string;
  slogan: string;
}

const defaultData: CandidateData = {
  nome: '',
  foto: '',
  banner: '',
  descricao: '',
  partido: '',
  numero: '',
  cargo: '',
  uf: '',
  slogan: '',
};

export default function CandidatoPage() {
  const [data, setData] = useState<CandidateData>(defaultData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/admin/candidate')
      .then((r) => r.json())
      .then((res) => setData(res.candidate || defaultData))
      .catch(() => toast.error('Erro ao carregar dados do candidato'))
      .finally(() => setLoading(false));
  }, []);

  function update(field: keyof CandidateData, value: string) {
    setData((prev) => ({ ...prev, [field]: value }));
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
        toast.success('Dados do candidato salvos com sucesso!');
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
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-[family-name:var(--font-anton)] tracking-wide">
            CANDIDATO
          </h2>
          <p className="text-gray-400 text-sm">Gerencie o perfil do candidato</p>
        </div>
        <Button
          size="sm"
          onClick={save}
          disabled={saving}
          className="bg-[#ff8608] hover:bg-[#e67600] text-white"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
          Salvar
        </Button>
      </div>

      {/* Banner Preview */}
      <div className="rounded-xl bg-[#111] border border-[#ff8608]/10 overflow-hidden">
        <div className="p-5 pb-3">
          <h3 className="text-base font-semibold text-white">Banner Oficial</h3>
          <p className="text-gray-500 text-xs mt-0.5">URL do banner de campanha</p>
        </div>
        <div className="px-5 pb-4 space-y-3">
          <Input
            value={data.banner}
            onChange={(e) => update('banner', e.target.value)}
            placeholder="https://exemplo.com/banner.jpg"
            className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
          />
          {data.banner && (
            <div className="relative rounded-lg overflow-hidden">
              <img
                src={data.banner}
                alt="Banner do candidato"
                className="w-full h-32 object-cover rounded-lg"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Photo + Name */}
      <div className="rounded-xl bg-[#111] border border-[#ff8608]/10 overflow-hidden">
        <div className="p-5 pb-3">
          <h3 className="text-base font-semibold text-white">Dados Pessoais</h3>
          <p className="text-gray-500 text-xs mt-0.5">Nome e foto do candidato</p>
        </div>
        <div className="px-5 pb-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <div className="space-y-1 flex-1">
              <label className="text-sm font-medium text-gray-300">Nome do Candidato</label>
              <Input
                value={data.nome}
                onChange={(e) => update('nome', e.target.value)}
                placeholder="Nome completo"
                className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            {data.foto && (
              <img
                src={data.foto}
                alt="Foto do candidato"
                className="w-[50px] h-[50px] rounded-full object-cover border-2 border-[#ff8608]/30 flex-shrink-0"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            )}
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-300">Foto do Candidato / URL da Foto</label>
            <Input
              value={data.foto}
              onChange={(e) => update('foto', e.target.value)}
              placeholder="https://exemplo.com/foto.jpg"
              className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-300">Descrição</label>
            <Textarea
              value={data.descricao}
              onChange={(e) => update('descricao', e.target.value)}
              rows={4}
              placeholder="Descrição do candidato..."
              className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
            />
          </div>
        </div>
      </div>

      {/* Informações */}
      <div className="rounded-xl bg-[#111] border border-[#ff8608]/10 overflow-hidden">
        <div className="p-5 pb-3">
          <h3 className="text-base font-semibold text-white">Informações</h3>
          <p className="text-gray-500 text-xs mt-0.5">Dados eleitorais e partido</p>
        </div>
        <div className="px-5 pb-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Partido</label>
              <Input
                value={data.partido}
                onChange={(e) => update('partido', e.target.value)}
                placeholder="Ex: PSOL"
                className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Número</label>
              <Input
                value={data.numero}
                onChange={(e) => update('numero', e.target.value)}
                placeholder="Ex: 5001"
                className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Cargo</label>
              <Input
                value={data.cargo}
                onChange={(e) => update('cargo', e.target.value)}
                placeholder="Ex: Deputado Federal"
                className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">UF</label>
              <Input
                value={data.uf}
                onChange={(e) => update('uf', e.target.value)}
                placeholder="Ex: DF"
                className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-300">Slogan</label>
            <Input
              value={data.slogan}
              onChange={(e) => update('slogan', e.target.value)}
              placeholder="Slogan de campanha"
              className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
