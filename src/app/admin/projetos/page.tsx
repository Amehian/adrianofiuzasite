'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, Save, Loader2, X } from 'lucide-react';

interface Project {
  icon: string;
  title: string;
  description: string;
  igLink: string;
  credits?: string;
  images: string[];
}

export default function ProjetosPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [otherInitiatives, setOtherInitiatives] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/admin/projects')
      .then((r) => r.json())
      .then((data) => {
        setProjects(data.projects || []);
        setOtherInitiatives(data.otherInitiatives || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function updateProject(index: number, field: keyof Project, value: string | string[]) {
    setProjects((prev) => {
      const updated = [...prev];
      (updated[index] as any)[field] = value;
      return updated;
    });
    setSaved(false);
  }

  function addProject() {
    setProjects((prev) => [
      ...prev,
      { icon: '', title: '', description: '', igLink: '', credits: '', images: [] },
    ]);
    setSaved(false);
  }

  function removeProject(index: number) {
    if (!confirm('Remover este projeto?')) return;
    setProjects((prev) => prev.filter((_, i) => i !== index));
    setSaved(false);
  }

  function addImage(projIdx: number) {
    setProjects((prev) => {
      const updated = [...prev];
      updated[projIdx] = { ...updated[projIdx], images: [...updated[projIdx].images, ''] };
      return updated;
    });
    setSaved(false);
  }

  function removeImage(projIdx: number, imgIdx: number) {
    setProjects((prev) => {
      const updated = [...prev];
      updated[projIdx] = {
        ...updated[projIdx],
        images: updated[projIdx].images.filter((_, i) => i !== imgIdx),
      };
      return updated;
    });
    setSaved(false);
  }

  function updateImage(projIdx: number, imgIdx: number, value: string) {
    setProjects((prev) => {
      const updated = [...prev];
      const imgs = [...updated[projIdx].images];
      imgs[imgIdx] = value;
      updated[projIdx] = { ...updated[projIdx], images: imgs };
      return updated;
    });
    setSaved(false);
  }

  function addInitiative() {
    setOtherInitiatives((prev) => [...prev, '']);
    setSaved(false);
  }

  function removeInitiative(idx: number) {
    setOtherInitiatives((prev) => prev.filter((_, i) => i !== idx));
    setSaved(false);
  }

  function updateInitiative(idx: number, value: string) {
    setOtherInitiatives((prev) => {
      const updated = [...prev];
      updated[idx] = value;
      return updated;
    });
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projects, otherInitiatives }),
      });
      if (res.ok) setSaved(true);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" /></div>;
  }

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-[family-name:var(--font-anton)] tracking-wide">PROJETOS</h2>
          <p className="text-gray-400 text-sm">Gerencie os projetos e iniciativas</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={addProject} className="border-gray-700 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white">
            <Plus className="w-4 h-4 mr-1" /> Novo Projeto
          </Button>
          <Button size="sm" onClick={save} disabled={saving} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
            {saved ? 'Salvo!' : 'Salvar Tudo'}
          </Button>
        </div>
      </div>

      {projects.map((proj, pIdx) => (
        <div key={pIdx} className="rounded-xl bg-[#111] border border-[#ff8608]/10 overflow-hidden">
          <div className="p-5 pb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">Projeto {pIdx + 1}</h3>
            <Button variant="ghost" size="icon" className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-8 w-8" onClick={() => removeProject(pIdx)}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
          <div className="px-5 pb-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-300">URL do Ícone</label>
                <Input value={proj.icon} onChange={(e) => updateProject(pIdx, 'icon', e.target.value)} placeholder="https://..." className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-300">Título</label>
                <Input value={proj.title} onChange={(e) => updateProject(pIdx, 'title', e.target.value)} placeholder="Nome do projeto" className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-300">Link do Instagram</label>
                <Input value={proj.igLink} onChange={(e) => updateProject(pIdx, 'igLink', e.target.value)} placeholder="https://instagram.com/..." className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-300">Créditos</label>
                <Input value={proj.credits || ''} onChange={(e) => updateProject(pIdx, 'credits', e.target.value)} placeholder="Foto: @..." className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-300">Descrição</label>
              <Textarea value={proj.description} onChange={(e) => updateProject(pIdx, 'description', e.target.value)} rows={3} className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-300">Imagens ({proj.images.length})</label>
                <Button variant="outline" size="sm" onClick={() => addImage(pIdx)} className="border-gray-700 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white"><Plus className="w-3 h-3 mr-1" /> Imagem</Button>
              </div>
              {proj.images.map((img, iIdx) => (
                <div key={iIdx} className="flex gap-2 items-center">
                  <Input value={img} onChange={(e) => updateImage(pIdx, iIdx, e.target.value)} placeholder="URL da imagem" className="flex-1 bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]" />
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => removeImage(pIdx, iIdx)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}

      {/* Other Initiatives */}
      <div className="rounded-xl bg-[#111] border border-[#ff8608]/10 overflow-hidden">
        <div className="p-5 pb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">Outras Iniciativas</h3>
          <Button variant="outline" size="sm" onClick={addInitiative} className="border-gray-700 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white"><Plus className="w-3 h-3 mr-1" /> Adicionar</Button>
        </div>
        <div className="px-5 pb-5 space-y-2">
          {otherInitiatives.map((init, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <Input value={init} onChange={(e) => updateInitiative(idx, e.target.value)} placeholder="Nome da iniciativa" className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]" />
              <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => removeInitiative(idx)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
