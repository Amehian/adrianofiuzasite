'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import {
  Users,
  Mail,
  FileText,
  FolderKanban,
  Video,
  Newspaper,
  Milestone,
  MessageCircle,
  Heart,
  Camera,
  CalendarDays,
  FileUp,
  UserCog,
} from 'lucide-react';

interface StatCard {
  label: string;
  value: number;
  icon: React.ReactNode;
}

interface ActivityItem {
  id: string;
  type: string;
  title: string;
  date: string;
}

interface QuickAction {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const quickActions: QuickAction[] = [
  { label: 'Propostas', href: '/admin/propostas', icon: <FileText className="w-4 h-4" /> },
  { label: 'Projetos & Cultura', href: '/admin/projetos-cultura', icon: <FolderKanban className="w-4 h-4" /> },
  { label: 'Vídeos', href: '/admin/videos', icon: <Video className="w-4 h-4" /> },
  { label: 'Notícias', href: '/admin/noticias', icon: <Newspaper className="w-4 h-4" /> },
  { label: 'Trajetória', href: '/admin/trajetoria', icon: <Milestone className="w-4 h-4" /> },
  { label: 'Vozes', href: '/admin/vozes', icon: <MessageCircleQuote className="w-4 h-4" /> },
  { label: 'Mural', href: '/admin/mural', icon: <Heart className="w-4 h-4" /> },
  { label: 'Galeria', href: '/admin/galeria', icon: <Camera className="w-4 h-4" /> },
  { label: 'Eventos', href: '/admin/eventos', icon: <CalendarDays className="w-4 h-4" /> },
  { label: 'Documentos', href: '/admin/documentos', icon: <FileUp className="w-4 h-4" /> },
  { label: 'Voluntários', href: '/admin/voluntarios', icon: <Users className="w-4 h-4" /> },
  { label: 'Newsletter', href: '/admin/newsletter', icon: <Mail className="w-4 h-4" /> },
  { label: 'Usuários', href: '/admin/usuarios', icon: <UserCog className="w-4 h-4" /> },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState<StatCard[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [
          volRes,
          nlRes,
          propRes,
          projRes,
          vidRes,
          newsRes,
          trajRes,
          voicesRes,
          wallRes,
          galRes,
          evtRes,
          docRes,
          usrRes,
          siteData,
        ] = await Promise.all([
          fetch('/api/admin/volunteers?limit=1').then((r) => r.json()).catch(() => ({})),
          fetch('/api/newsletter').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/proposals-db').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/projects-culture').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/videos').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/news').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/trajectory').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/supporters/voices').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/supporters/wall').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/gallery').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/events').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/documents').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/users').then((r) => r.json()).catch(() => ({})),
          fetch('/api/site-data').then((r) => r.json()).catch(() => ({})),
        ]);

        const cards: StatCard[] = [
          { label: 'Voluntários', value: volRes.total || 0, icon: <Users className="w-6 h-6" /> },
          { label: 'Newsletter', value: nlRes.total || 0, icon: <Mail className="w-6 h-6" /> },
          { label: 'Propostas', value: (propRes.proposals || []).length, icon: <FileText className="w-6 h-6" /> },
          { label: 'Projetos', value: (projRes.projects || []).length, icon: <FolderKanban className="w-6 h-6" /> },
          { label: 'Vídeos', value: (vidRes.videos || []).length, icon: <Video className="w-6 h-6" /> },
          { label: 'Notícias', value: (newsRes.news || []).length, icon: <Newspaper className="w-6 h-6" /> },
          { label: 'Trajetória', value: (trajRes.trajectory || []).length, icon: <Milestone className="w-6 h-6" /> },
          { label: 'Vozes', value: (voicesRes.voices || []).length, icon: <MessageCircleQuote className="w-6 h-6" /> },
          { label: 'Mural', value: (wallRes.wall || []).length, icon: <Heart className="w-6 h-6" /> },
          { label: 'Galeria', value: (galRes.gallery || []).length, icon: <Camera className="w-6 h-6" /> },
          { label: 'Eventos', value: (evtRes.events || []).length, icon: <CalendarDays className="w-6 h-6" /> },
          { label: 'Documentos', value: (docRes.documents || []).length, icon: <FileUp className="w-6 h-6" /> },
          { label: 'Usuários', value: (usrRes.users || []).length, icon: <UserCog className="w-6 h-6" /> },
        ];
        setStats(cards);

        // Build recent activity from site-data
        const actItems: ActivityItem[] = [];

        const mapItems = (arr: any[], type: string, titleField: string) => {
          arr.forEach((item) => {
            const date = item.updatedAt || item.createdAt;
            if (date) {
              actItems.push({
                id: `${type}-${item.id}`,
                type,
                title: item[titleField] || 'Sem título',
                date,
              });
            }
          });
        };

        if (siteData) {
          mapItems(siteData.videos || [], 'Vídeo', 'title');
          mapItems(siteData.news || [], 'Notícia', 'title');
          mapItems(siteData.trajectory || [], 'Trajetória', 'title');
          mapItems(siteData.supporterVoices || [], 'Voz', 'name');
          mapItems(siteData.supporterWall || [], 'Mural', 'name');
          mapItems(siteData.gallery || [], 'Galeria', 'title');
          mapItems(siteData.events || [], 'Evento', 'title');
          mapItems(siteData.documents || [], 'Documento', 'title');
          mapItems(siteData.projects || [], 'Projeto', 'title');
          mapItems(siteData.proposals || [], 'Proposta', 'title');
        }

        actItems.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setActivities(actItems.slice(0, 15));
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
    <div className="space-y-6 admin-dashboard">
      <div>
        <h2 className="admin-text-primary text-2xl font-bold">Dashboard</h2>
        <p className="admin-text-muted text-sm mt-1">Visão geral do painel</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-4 gap-4">
        {stats.map((card) => (
          <Card key={card.label} className="admin-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="admin-text-muted text-xs font-medium truncate">{card.label}</p>
                  <p className="text-2xl font-bold mt-1 text-[#ff8608]">{card.value}</p>
                </div>
                <div className="text-[#ff8608]/60 flex-shrink-0 ml-2">{card.icon}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Two columns: Recent Activity + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card className="admin-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="admin-text-primary text-lg font-semibold">Atividade Recente</CardTitle>
            <Badge
              variant="secondary"
              className="text-xs bg-[#ff8608]/15 text-[#ff8608] border-[#ff8608]/20 hover:bg-[#ff8608]/20"
            >
              {activities.length} itens
            </Badge>
          </CardHeader>
          <CardContent className="p-0 px-4 pb-4">
            <div className="max-h-[420px] overflow-y-auto admin-scroll">
              {activities.length === 0 ? (
                <p className="text-sm admin-text-muted text-center py-8">
                  Nenhuma atividade recente
                </p>
              ) : (
                <div className="admin-divide">
                  {activities.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0 flex-1 mr-3">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="secondary"
                            className="text-[10px] bg-[#ff8608]/10 text-[#ff8608] border-[#ff8608]/15 flex-shrink-0"
                          >
                            {item.type}
                          </Badge>
                          <p className="text-sm admin-text-secondary truncate">
                            {item.title}
                          </p>
                        </div>
                      </div>
                      <p className="text-[11px] admin-text-muted flex-shrink-0">
                        {new Date(item.date).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="admin-card">
          <CardHeader className="pb-2">
            <CardTitle className="admin-text-primary text-lg font-semibold">Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="p-0 px-4 pb-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[420px] overflow-y-auto admin-scroll">
              {quickActions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="admin-quick-action flex flex-col items-center justify-center gap-2 p-3 rounded-xl transition-all duration-200 group"
                >
                  <div className="text-[#ff8608]/60 group-hover:text-[#ff8608] transition-colors">
                    {action.icon}
                  </div>
                  <span className="text-xs font-medium text-center leading-tight admin-text-secondary">
                    {action.label}
                  </span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Theme-aware styles */}
      <style jsx global>{`
        /* Dark theme (default) */
        .admin-text-primary { color: white; }
        .admin-text-muted { color: #9ca3af; }
        .admin-text-secondary { color: #d1d5db; }
        .admin-card {
          background: #111;
          border: 1px solid rgba(255, 134, 8, 0.1);
        }
        .admin-divide > :not(:last-child) {
          border-bottom: 1px solid #1f2937;
        }
        .admin-quick-action {
          background: #1a1a1a;
          border: 1px solid #374151;
        }
        .admin-quick-action:hover {
          border-color: rgba(255, 134, 8, 0.4);
          background: rgba(255, 134, 8, 0.05);
        }

        /* Light theme overrides */
        [data-admin-theme="light"] .admin-text-primary {
          color: #111827;
        }
        [data-admin-theme="light"] .admin-text-muted {
          color: #6b7280;
        }
        [data-admin-theme="light"] .admin-text-secondary {
          color: #374151;
        }
        [data-admin-theme="light"] .admin-card {
          background: white;
          border: 1px solid #e5e7eb;
        }
        [data-admin-theme="light"] .admin-divide > :not(:last-child) {
          border-bottom-color: #f3f4f6;
        }
        [data-admin-theme="light"] .admin-quick-action {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
        }
        [data-admin-theme="light"] .admin-quick-action:hover {
          border-color: rgba(255, 134, 8, 0.4);
          background: rgba(255, 134, 8, 0.05);
        }
      `}</style>

      {/* Custom scrollbar */}
      <style jsx global>{`
        .admin-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .admin-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .admin-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 134, 8, 0.2);
          border-radius: 4px;
        }
        .admin-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 134, 8, 0.4);
        }
      `}</style>
    </div>
  );
}
