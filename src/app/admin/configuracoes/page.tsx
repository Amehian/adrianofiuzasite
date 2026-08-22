'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Save, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminCard } from '@/components/admin/AdminCard';

interface SiteConfig {
  candidateName?: string; slogan?: string; instagram?: string; youtube?: string;
  facebook?: string; twitter?: string; phone?: string; whatsapp?: string;
  email?: string; address?: string; [key: string]: string | undefined;
}

export default function ConfiguracoesPage() {
  const { cls } = useAdminTheme();
  const [config, setConfig] = useState<SiteConfig>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json()).then((data) => setConfig(data.settings || {}))
      .catch(() => toast.error('Erro ao carregar configurações')).finally(() => setLoading(false));
  }, []);

  function update(key: string, value: string) { setConfig((prev) => ({ ...prev, [key]: value })); setSaved(false); }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(config) });
      if (res.ok) { setSaved(true); toast.success('✅ Configurações salvas com sucesso!'); }
      else toast.error('Erro ao salvar configurações');
    } catch { toast.error('Erro de conexão ao salvar'); } finally { setSaving(false); }
  }

  if (loading) return (<div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" /></div>);

  const fields = [
    { section: '👤 Candidato', items: [
      { key: 'candidateName', label: '📝 Nome do Candidato' },
      { key: 'slogan', label: '💬 Slogan' },
    ]},
    { section: '📱 Redes Sociais', items: [
      { key: 'instagram', label: '📸 Instagram' },
      { key: 'youtube', label: '📺 YouTube' },
      { key: 'facebook', label: '📘 Facebook' },
      { key: 'twitter', label: '🐦 Twitter / X' },
    ]},
    { section: '📞 Contato', items: [
      { key: 'phone', label: '📱 Telefone' },
      { key: 'whatsapp', label: '💬 WhatsApp' },
      { key: 'email', label: '📧 E-mail' },
      { key: 'address', label: '📍 Endereço' },
    ]},
  ];

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="🛠️"
        title="CONFIGURAÇÕES"
        subtitle="Informações gerais do site"
        action={
          <Button size="sm" onClick={save} disabled={saving} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}{saved ? '✅ Salvo!' : '💾 Salvar'}
          </Button>
        }
      />

      {fields.map((section) => (
        <AdminCard key={section.section}>
          <div className="p-5 pb-3"><h3 className={`text-base font-semibold ${cls.text}`}>{section.section}</h3></div>
          <div className="px-5 pb-5 space-y-4">
            {section.items.map((item) => (
              <div key={item.key} className="space-y-1">
                <label className={`text-sm font-medium ${cls.label}`}>{item.label}</label>
                <Input value={config[item.key] || ''} onChange={(e) => update(item.key, e.target.value)} placeholder={item.label} className={cls.input} />
              </div>
            ))}
          </div>
        </AdminCard>
      ))}

      <div className="rounded-xl bg-[#ff8608]/[0.03] border border-[#ff8608]/20 overflow-hidden">
        <div className="p-5 pb-3"><h3 className="text-base font-semibold text-[#ff8608]">🔐 Credenciais do Painel</h3></div>
        <div className="px-5 pb-5">
          <p className={`text-sm ${cls.textSecondary} mb-3`}>Para alterar a senha do painel, defina as variáveis de ambiente no servidor:</p>
          <code className={`block ${cls.input} p-4 rounded-lg text-sm border-[#ff8608]/10 whitespace-pre-wrap`}>
            ADMIN_USER=seu_usuario
            ADMIN_PASS=sua_senha
            ADMIN_JWT_SECRET=chave-secreta-super-forte
          </code>
        </div>
      </div>
    </div>
  );
}
