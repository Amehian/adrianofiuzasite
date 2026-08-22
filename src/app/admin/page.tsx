'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { useAdminTheme } from '@/lib/admin-theme';

interface StatCard {
  label: string;
  value: number;
  emoji: string;
  color: string;
}

interface QuickAction {
  label: string;
  href: string;
  emoji: string;
}

const quickActions: QuickAction[] = [
  { label: 'Candidato', href: '/admin/candidato', emoji: '👤' },
  { label: 'Propostas', href: '/admin/propostas', emoji: '📋' },
  { label: 'Projetos', href: '/admin/projetos-cultura', emoji: '🎨' },
  { label: 'Vídeos', href: '/admin/videos', emoji: '🎬' },
  { label: 'Notícias', href: '/admin/noticias', emoji: '📰' },
  { label: 'Trajetória', href: '/admin/trajetoria', emoji: '🛤️' },
  { label: 'Vozes', href: '/admin/vozes', emoji: '🗣️' },
  { label: 'Mural', href: '/admin/mural', emoji: '🧱' },
  { label: 'Galeria', href: '/admin/galeria', emoji: '🖼️' },
  { label: 'Eventos', href: '/admin/eventos', emoji: '📅' },
  { label: 'Documentos', href: '/admin/documentos', emoji: '📄' },
  { label: 'Links Sociais', href: '/admin/redes-sociais', emoji: '🔗' },
  { label: 'FAQ', href: '/admin/faqs', emoji: '❓' },
  { label: 'Parceiros', href: '/admin/parceiros', emoji: '🤝' },
  { label: 'Usuários', href: '/admin/usuarios', emoji: '🔐' },
];

const statEmojis: Record<string, { emoji: string; color: string }> = {
  'Voluntários': { emoji: '🤝', color: 'text-green-400' },
  'Newsletter': { emoji: '📬', color: 'text-blue-400' },
  'Propostas': { emoji: '📋', color: 'text-[#ff8608]' },
  'Projetos': { emoji: '🎨', color: 'text-purple-400' },
  'Vídeos': { emoji: '🎬', color: 'text-red-400' },
  'Notícias': { emoji: '📰', color: 'text-yellow-400' },
  'Trajetória': { emoji: '🛤️', color: 'text-cyan-400' },
  'Vozes': { emoji: '🗣️', color: 'text-pink-400' },
  'Mural': { emoji: '🧱', color: 'text-rose-400' },
  'Galeria': { emoji: '🖼️', color: 'text-emerald-400' },
  'Eventos': { emoji: '📅', color: 'text-indigo-400' },
  'Documentos': { emoji: '📄', color: 'text-orange-400' },
  'Usuários': { emoji: '🔐', color: 'text-slate-400' },
};

function AnimatedNumber({ value }: { value: number }) {
  const [displayed, setDisplayed] = useState(0);
  useEffect(() => {
    let start = 0;
    const duration = 800;
    const step = Math.max(1, Math.ceil(value / (duration / 16)));
    const timer = setInterval(() => {
      start += step;
      if (start >= value) {
        setDisplayed(value);
        clearInterval(timer);
      } else {
        setDisplayed(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <span>{displayed}</span>;
}

export default function AdminDashboard() {
  const { cls } = useAdminTheme();
  const [stats, setStats] = useState<StatCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [
          volRes, nlRes, propRes, projRes, vidRes, newsRes,
          trajRes, voicesRes, wallRes, galRes, evtRes, docRes, usrRes,
        ] = await Promise.all([
          fetch('/api/admin/volunteers?limit=1').then((r) => r.json()).catch(() => ({})),
          fetch('/api/newsletter').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/proposals-db').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/projects').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/videos').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/news').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/trajectory').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/voices').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/supporters').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/gallery').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/events').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/documents').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/users').then((r) => r.json()).catch(() => ({})),
        ]);

        const raw = [
          { label: 'Voluntários', value: volRes.total || 0 },
          { label: 'Newsletter', value: nlRes.total || 0 },
          { label: 'Propostas', value: (propRes.proposals || []).length },
          { label: 'Projetos', value: (projRes.projects || []).length },
          { label: 'Vídeos', value: (vidRes.videos || []).length },
          { label: 'Notícias', value: (newsRes.news || []).length },
          { label: 'Trajetória', value: (trajRes.trajectory || []).length },
          { label: 'Vozes', value: (voicesRes.voices || []).length },
          { label: 'Mural', value: (wallRes.supporters || []).length },
          { label: 'Galeria', value: (galRes.items || []).length },
          { label: 'Eventos', value: (evtRes.events || []).length },
          { label: 'Documentos', value: (docRes.documents || []).length },
          { label: 'Usuários', value: (usrRes.users || []).length },
        ];

        const cards: StatCard[] = raw.map((r) => {
          const meta = statEmojis[r.label] || { emoji: '📊', color: 'text-[#ff8608]' };
          return { ...r, emoji: meta.emoji, color: meta.color };
        });
        setStats(cards);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className={`text-2xl font-bold ${cls.headerTitle}`}>📊 Dashboard</h2>
        <p className={`${cls.headerSub} text-sm mt-1`}>Visão geral do painel de controle</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {stats.map((card) => (
          <Card key={card.label} className={`${cls.card} border ${cls.cardBorder} group hover:scale-[1.02] transition-transform duration-200`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className={`text-xs ${cls.textSecondary} font-medium truncate`}>{card.emoji} {card.label}</p>
                  <p className={`text-2xl font-bold mt-1 ${card.color}`}>
                    <AnimatedNumber value={card.value} />
                  </p>
                </div>
                <div className={`text-3xl opacity-30 group-hover:opacity-60 transition-opacity`}>{card.emoji}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card className={`${cls.card} border ${cls.cardBorder}`}>
        <CardHeader className="pb-2">
          <CardTitle className={`text-lg font-semibold ${cls.text}`}>⚡ Ações Rápidas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border ${cls.cardBorder} ${cls.hover} transition-all duration-200 group hover:scale-105 hover:border-[#ff8608]/40 hover:shadow-lg hover:shadow-[#ff8608]/5`}
              >
                <span className="text-2xl group-hover:scale-110 transition-transform duration-200">{action.emoji}</span>
                <span className={`text-[11px] font-medium text-center leading-tight ${cls.textSecondary} group-hover:text-[#ff8608] transition-colors`}>
                  {action.label}
                </span>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
