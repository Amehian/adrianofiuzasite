'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Plus, Trash2, Save, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminCard } from '@/components/admin/AdminCard';

interface Project {
  icon: string;
  title: string;
  description: string;
  igLink: string;
  credits?: string;
  images: string[];
}

export default function ProjetosPage() {
  const { cls } = useAdminTheme();
  const [projects, setProjects] = useState<Project[]>([]);
  const [otherInitiatives, setOtherInitiatives] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteType, setDeleteType] = useState<'project' | 'initiative' | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/admin/projects')
      .then((r) => r.json())
      .then((data) => {
        setProjects(data.projects || []);
        setOtherInitiatives(data.otherInitiatives || []);
      })
      .catch(() => toast.error('Erro ao carregar projetos'))
      .finally(() => setLoading(false));
  }, []);

  function updateProject(index: number, field: keyof Project, value: string | string[]) {
    setProjects((prev) => {
      const updated = [...prev];
      (updated[index] as Record<string, unknown>)[field] = value;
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

  function confirmRemoveProject(index: number) {
    setDeleteType('project');
    setDeleteIndex(index);
    setDeleteDialogOpen(true);
  }

  function confirmRemoveInitiative(idx: number) {
    setDeleteType('initiative');
    setDeleteIndex(idx);
    setDeleteDialogOpen(true);
  }

  function executeDelete() {
    if (deleteType === 'project' && deleteIndex !== null) {
      setProjects((prev) => prev.filter((_, i) => i !== deleteIndex));
      setSaved(false);
    } else if (deleteType === 'initiative' && deleteIndex !== null) {
      setOtherInitiatives((prev) => prev.filter((_, i) => i !== deleteIndex));
      setSaved(false);
    }
    setDeleteDialogOpen(false);
    setDeleteType(null);
    setDeleteIndex(null);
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
      if (res.ok) {
        setSaved(true);
        toast.success('✅ Projetos salvos!');
      } else {
        toast.error('Erro ao salvar projetos');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" /></div>;
  }

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="🎭"
        title="PROJETOS"
        subtitle="Gerencie os projetos e iniciativas"
        action={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={addProject} className={cls.btnOutline}>
              <Plus className="w-4 h-4 mr-1" /> Novo Projeto
            </Button>
            <Button size="sm" onClick={save} disabled={saving} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
              {saved ? 'Salvo!' : 'Salvar Tudo'}
            </Button>
          </div>
        }
      />

      {projects.map((proj, pIdx) => (
        <AdminCard key={pIdx}>
          <div className="p-5 pb-3 flex items-center justify-between">
            <h3 className={`text-base font-semibold ${cls.text}`}>Projeto {pIdx + 1}</h3>
            <Button variant="ghost" size="icon" className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-8 w-8" onClick={() => confirmRemoveProject(pIdx)}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
          <div className="px-5 pb-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className={`text-sm font-medium ${cls.label}`}>URL do Ícone</label>
                <Input value={proj.icon} onChange={(e) => updateProject(pIdx, 'icon', e.target.value)} placeholder="https://..." className={cls.input} />
              </div>
              <div className="space-y-1">
                <label className={`text-sm font-medium ${cls.label}`}>Título</label>
                <Input value={proj.title} onChange={(e) => updateProject(pIdx, 'title', e.target.value)} placeholder="Nome do projeto" className={cls.input} />
              </div>
              <div className="space-y-1">
                <label className={`text-sm font-medium ${cls.label}`}>Link do Instagram</label>
                <Input value={proj.igLink} onChange={(e) => updateProject(pIdx, 'igLink', e.target.value)} placeholder="https://instagram.com/..." className={cls.input} />
              </div>
              <div className="space-y-1">
                <label className={`text-sm font-medium ${cls.label}`}>Créditos</label>
                <Input value={proj.credits || ''} onChange={(e) => updateProject(pIdx, 'credits', e.target.value)} placeholder="Foto: @..." className={cls.input} />
              </div>
            </div>
            <div className="space-y-1">
              <label className={`text-sm font-medium ${cls.label}`}>Descrição</label>
              <Textarea value={proj.description} onChange={(e) => updateProject(pIdx, 'description', e.target.value)} rows={3} className={cls.input} />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className={`text-sm font-medium ${cls.label}`}>Imagens ({proj.images.length})</label>
                <Button variant="outline" size="sm" onClick={() => addImage(pIdx)} className={cls.btnOutline}><Plus className="w-3 h-3 mr-1" /> Imagem</Button>
              </div>
              {proj.images.map((img, iIdx) => (
                <div key={iIdx} className="flex gap-2 items-center">
                  <Input value={img} onChange={(e) => updateImage(pIdx, iIdx, e.target.value)} placeholder="URL da imagem" className={`flex-1 ${cls.input}`} />
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => removeImage(pIdx, iIdx)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </AdminCard>
      ))}

      {/* Other Initiatives */}
      <AdminCard>
        <div className="p-5 pb-3 flex items-center justify-between">
          <h3 className={`text-base font-semibold ${cls.text}`}>Outras Iniciativas</h3>
          <Button variant="outline" size="sm" onClick={addInitiative} className={cls.btnOutline}><Plus className="w-3 h-3 mr-1" /> Adicionar</Button>
        </div>
        <div className="px-5 pb-5 space-y-2">
          {otherInitiatives.map((init, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <Input value={init} onChange={(e) => updateInitiative(idx, e.target.value)} placeholder="Nome da iniciativa" className={cls.input} />
              <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => confirmRemoveInitiative(idx)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </AdminCard>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} ${cls.text} max-w-sm`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>Confirmar exclusão</DialogTitle>
            <DialogDescription className={cls.textMuted}>
              Tem certeza que deseja remover este {deleteType === 'project' ? 'projeto' : 'iniciativa'}? Lembre-se de salvar as alterações.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className={cls.btnOutline}>Cancelar</Button>
            <Button variant="destructive" onClick={executeDelete} className="bg-red-600 hover:bg-red-700 text-white">
              Remover
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
