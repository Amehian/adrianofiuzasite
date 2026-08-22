'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Save, Loader2 } from 'lucide-react';

interface SiteConfig {
  candidateName?: string;
  slogan?: string;
  instagram?: string;
  youtube?: string;
  facebook?: string;
  twitter?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  [key: string]: string | undefined;
}

export default function ConfiguracoesPage() {
  const [config, setConfig] = useState<SiteConfig>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((data) => setConfig(data.settings || {}))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function update(key: string, value: string) {
    setConfig((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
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

  const fields = [
    { section: 'Candidato', items: [
      { key: 'candidateName', label: 'Nome do Candidato' },
      { key: 'slogan', label: 'Slogan' },
    ]},
    { section: 'Redes Sociais', items: [
      { key: 'instagram', label: 'Instagram' },
      { key: 'youtube', label: 'YouTube' },
      { key: 'facebook', label: 'Facebook' },
      { key: 'twitter', label: 'Twitter / X' },
    ]},
    { section: 'Contato', items: [
      { key: 'phone', label: 'Telefone' },
      { key: 'whatsapp', label: 'WhatsApp' },
      { key: 'email', label: 'E-mail' },
      { key: 'address', label: 'Endereço' },
    ]},
  ];

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-[family-name:var(--font-anton)] tracking-wide">CONFIGURAÇÕES</h2>
          <p className="text-gray-400 text-sm">Informações gerais do site</p>
        </div>
        <Button size="sm" onClick={save} disabled={saving} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
          {saved ? 'Salvo!' : 'Salvar'}
        </Button>
      </div>

      {fields.map((section) => (
        <div key={section.section} className="rounded-xl bg-[#111] border border-[#ff8608]/10 overflow-hidden">
          <div className="p-5 pb-3">
            <h3 className="text-base font-semibold text-white">{section.section}</h3>
          </div>
          <div className="px-5 pb-5 space-y-4">
            {section.items.map((item) => (
              <div key={item.key} className="space-y-1">
                <label className="text-sm font-medium text-gray-300">{item.label}</label>
                <Input
                  value={config[item.key] || ''}
                  onChange={(e) => update(item.key, e.target.value)}
                  placeholder={item.label}
                  className="bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
                />
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Credenciais do Admin */}
      <div className="rounded-xl bg-[#ff8608]/[0.03] border border-[#ff8608]/20 overflow-hidden">
        <div className="p-5 pb-3">
          <h3 className="text-base font-semibold text-[#ff8608]">Credenciais do Painel</h3>
        </div>
        <div className="px-5 pb-5">
          <p className="text-sm text-gray-400 mb-3">
            Para alterar a senha do painel, defina as variáveis de ambiente no servidor:
          </p>
          <code className="block bg-[#1a1a1a] text-gray-300 p-4 rounded-lg text-sm border border-[#ff8608]/10">
            ADMIN_USER=seu_usuario<br />
            ADMIN_PASS=sua_senha<br />
            ADMIN_JWT_SECRET=chave-secreta-super-forte
          </code>
        </div>
      </div>
    </div>
  );
}
