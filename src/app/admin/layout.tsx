'use client';

import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LogOut,
  Shield,
  Clock,
  ChevronLeft,
  Menu,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { AdminThemeProvider, useAdminTheme } from '@/lib/admin-theme';

interface NavItem {
  href: string;
  label: string;
  emoji: string;
}

interface NavGroup {
  label: string;
  emoji: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: 'Geral',
    emoji: '⚙️',
    items: [
      { href: '/admin', label: 'Dashboard', emoji: '📊' },
      { href: '/admin/candidato', label: 'Candidato', emoji: '👤' },
      { href: '/admin/configuracoes', label: 'Configurações', emoji: '🛠️' },
    ],
  },
  {
    label: 'Conteúdo',
    emoji: '📝',
    items: [
      { href: '/admin/propostas', label: 'Propostas', emoji: '📋' },
      { href: '/admin/projetos-cultura', label: 'Projetos & Cultura', emoji: '🎨' },
      { href: '/admin/videos', label: 'Vídeos', emoji: '🎬' },
      { href: '/admin/noticias', label: 'Notícias', emoji: '📰' },
      { href: '/admin/trajetoria', label: 'Trajetória', emoji: '🛤️' },
      { href: '/admin/documentos', label: 'Documentos', emoji: '📄' },
    ],
  },
  {
    label: 'Comunidade',
    emoji: '👥',
    items: [
      { href: '/admin/vozes', label: 'Vozes que Apoiam', emoji: '🗣️' },
      { href: '/admin/mural', label: 'Mural de Apoio', emoji: '🧱' },
      { href: '/admin/usuarios', label: 'Usuários', emoji: '🔐' },
    ],
  },
  {
    label: 'Mídia & Eventos',
    emoji: '🎥',
    items: [
      { href: '/admin/galeria', label: 'Galeria', emoji: '🖼️' },
      { href: '/admin/eventos', label: 'Eventos', emoji: '📅' },
      { href: '/admin/redes-sociais', label: 'Links Sociais', emoji: '🔗' },
      { href: '/admin/midia', label: 'Mídia', emoji: '📁' },
    ],
  },
  {
    label: 'Marketing',
    emoji: '📣',
    items: [
      { href: '/admin/voluntarios', label: 'Voluntários', emoji: '🤝' },
      { href: '/admin/newsletter', label: 'Newsletter', emoji: '📬' },
      { href: '/admin/parceiros', label: 'Parceiros', emoji: '🤝' },
      { href: '/admin/faqs', label: 'FAQ', emoji: '❓' },
    ],
  },
];

function AdminLayoutInner({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { dark, toggle, cls } = useAdminTheme();
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [clock, setClock] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('master');
  const [ip, setIp] = useState('***.***.***.***');

  useEffect(() => {
    const updateClock = () => {
      setClock(
        new Date().toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch('/api/admin/auth/verify')
      .then((r) => r.json())
      .then((data) => {
        if (data.valid) {
          setAuthed(true);
          setUsername(data.username || 'admin');
          setRole(data.role || 'master');
        } else {
          router.push('/admin/login');
        }
      })
      .catch(() => router.push('/admin/login'))
      .finally(() => setChecking(false));
  }, [router]);

  useEffect(() => {
    fetch('https://api.ipify.org?format=json')
      .then((r) => r.json())
      .then((data) => {
        const parts = data.ip.split('.');
        setIp(`${parts[0]}.${'**'}.${'***'}.${parts[3]}`);
      })
      .catch(() => {});
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  }, [router]);

  if (pathname === '/admin/login') return <>{children}</>;

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-[#ff8608] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!authed) {
    if (typeof window !== 'undefined') {
      router.push('/admin/login');
    }
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-[#ff8608] border-t-transparent rounded-full" />
      </div>
    );
  }

  const sidebarBg = dark ? 'bg-[#0a0a0a]' : 'bg-white';
  const borderColor = dark ? 'border-[#ff8608]/10' : 'border-gray-200';
  const textPrimary = dark ? 'text-white' : 'text-gray-900';
  const textMuted = dark ? 'text-gray-500' : 'text-gray-400';
  const textSecondary = dark ? 'text-gray-400' : 'text-gray-500';
  const hoverBg = dark ? 'hover:bg-white/5' : 'hover:bg-gray-100';
  const activeBg = dark ? 'bg-[#ff8608]/10' : 'bg-[#ff8608]/10';
  const securityBg = dark ? 'bg-white/5' : 'bg-gray-50';
  const securityBorder = dark ? 'border-white/5' : 'border-gray-200';
  const sepColor = dark ? 'bg-[#ff8608]/10' : 'bg-gray-200';
  const navText = dark ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-700';

  return (
    <div className={`min-h-screen flex ${cls.bg} ${!dark ? 'text-gray-900' : ''}`}>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col ${sidebarBg} border-r ${borderColor} ${textPrimary} transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        {/* Header */}
        <div className="p-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#ff8608] rounded-lg flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <div className="flex items-center gap-2">
                  <h1 className={`font-bold text-sm leading-tight ${textPrimary}`}>Adriano Fiúza</h1>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#ff8608] text-white">
                    5001
                  </span>
                </div>
                <p className="text-[11px] text-[#ff8608]">PSOL-DF</p>
              </div>
            )}
          </div>
        </div>

        {/* Security Badge */}
        {!collapsed && (
          <div className={`mx-3 mb-2 p-2 ${securityBg} backdrop-blur-sm rounded-lg border ${securityBorder} space-y-1`}>
            <div className={`flex items-center gap-2 text-[11px] ${textSecondary}`}>
              <Shield className="w-3 h-3 text-green-500" />
              <span>Conexão segura</span>
            </div>
            <div className={`text-[11px] ${textMuted}`}>IP: {ip}</div>
            <div className={`text-[11px] ${textMuted}`}>Usuário: {username}</div>
            <div className={`text-[11px] ${textSecondary}`}>
              Nível: <span className={role === 'master' ? 'text-red-400' : role === 'editor' ? 'text-[#ff8608]' : 'text-blue-400'}>{role}</span>
            </div>
            <div className={`flex items-center gap-1 text-[11px] ${textMuted}`}>
              <Clock className="w-3 h-3" />
              <span>{clock}</span>
            </div>
          </div>
        )}

        <Separator className={`${sepColor} mx-3`} />

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
          {navGroups.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <p className={`px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider ${textMuted} flex items-center gap-1.5`}>
                  <span>{group.emoji}</span> {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive =
                    item.href === '/admin'
                      ? pathname === '/admin'
                      : pathname.startsWith(item.href);

                  const linkContent = (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors border-l-2 ${
                        isActive
                          ? `${activeBg} text-[#ff8608] border-[#ff8608]`
                          : `${navText} ${hoverBg} border-transparent`
                      } ${collapsed ? 'justify-center border-l-0' : ''}`}
                    >
                      <span className="text-base flex-shrink-0">{item.emoji}</span>
                      {!collapsed && <span className="text-[13px]">{item.label}</span>}
                    </Link>
                  );

                  if (collapsed) {
                    return (
                      <Tooltip key={item.href} delayDuration={0}>
                        <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                        <TooltipContent
                          side="right"
                          className={dark ? 'bg-[#1a1a1a] text-white border-[#ff8608]/20' : 'bg-white text-gray-900 border-gray-200 shadow-lg'}
                        >
                          {item.emoji} {item.label}
                        </TooltipContent>
                      </Tooltip>
                    );
                  }
                  return linkContent;
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-3 flex-shrink-0 space-y-2">
          <Separator className={`${sepColor}`} />
          <Button
            variant="ghost"
            onClick={toggle}
            className={`w-full ${textSecondary} ${hoverBg} ${collapsed ? 'justify-center px-0' : 'justify-start'}`}
          >
            {dark ? <Sun className="w-4 h-4 flex-shrink-0" /> : <Moon className="w-4 h-4 flex-shrink-0" />}
            {!collapsed && <span className="ml-3 text-sm">{dark ? '☀️ Modo Claro' : '🌙 Modo Escuro'}</span>}
          </Button>
          <Button
            variant="ghost"
            onClick={logout}
            className={`w-full text-red-400 hover:text-red-300 hover:bg-red-500/10 ${collapsed ? 'justify-center px-0' : 'justify-start'}`}
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span className="ml-3 text-sm">🚪 Sair</span>}
          </Button>
        </div>
      </aside>

      {/* Mobile toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-3 left-3 z-50 md:hidden bg-white/90 border border-gray-200 shadow-lg rounded-full"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="w-5 h-5 text-gray-700" /> : <Menu className="w-5 h-5 text-[#ff8608]" />}
      </Button>

      {/* Main */}
      <main
        className={`flex-1 ${cls.bg} transition-all duration-300 ${
          collapsed ? 'md:ml-16' : 'md:ml-64'
        }`}
      >
        <div className="p-4 md:p-6 lg:p-8">
          <div className="hidden md:flex justify-end items-center mb-4 gap-2">
            <Button
              variant="outline"
              size="icon"
              className={`w-8 h-8 ${textMuted} ${
                dark ? 'border-gray-800 hover:border-[#ff8608]/30 hover:text-gray-300' : 'border-gray-200 hover:border-[#ff8608]/30 hover:text-gray-600'
              } bg-transparent`}
              onClick={toggle}
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className={`w-8 h-8 ${textMuted} ${
                dark ? 'border-gray-800 hover:border-[#ff8608]/30 hover:text-gray-300' : 'border-gray-200 hover:border-[#ff8608]/30 hover:text-gray-600'
              } bg-transparent`}
              onClick={() => setCollapsed(!collapsed)}
            >
              <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
            </Button>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminThemeProvider>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </AdminThemeProvider>
  );
}
