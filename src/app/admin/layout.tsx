'use client';

import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Mail,
  FolderKanban,
  FileText,
  Image as ImageIcon,
  Settings,
  LogOut,
  Shield,
  Clock,
  ChevronLeft,
  Menu,
  User,
  Video,
  Newspaper,
  Milestone,
  MessageCircleQuote,
  Heart,
  Camera,
  CalendarDays,
  Link2,
  FileUp,
  Palette,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface NavGroup {
  label: string;
  items: { href: string; label: string; icon: React.ElementType }[];
}

const navGroups: NavGroup[] = [
  {
    label: 'Geral',
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/candidato', label: 'Candidato', icon: User },
      { href: '/admin/configuracoes', label: 'Configurações', icon: Settings },
    ],
  },
  {
    label: 'Conteúdo',
    items: [
      { href: '/admin/propostas', label: 'Propostas', icon: FileText },
      { href: '/admin/projetos', label: 'Projetos & Cultura', icon: FolderKanban },
      { href: '/admin/videos', label: 'Vídeos', icon: Video },
      { href: '/admin/noticias', label: 'Notícias', icon: Newspaper },
      { href: '/admin/trajetoria', label: 'Trajetória', icon: Milestone },
      { href: '/admin/documentos', label: 'Documentos', icon: FileUp },
    ],
  },
  {
    label: 'Comunidade',
    items: [
      { href: '/admin/vozes', label: 'Vozes que Apoiam', icon: MessageCircleQuote },
      { href: '/admin/mural', label: 'Mural de Apoio', icon: Heart },
      { href: '/admin/usuarios', label: 'Usuários', icon: Users },
    ],
  },
  {
    label: 'Mídia & Eventos',
    items: [
      { href: '/admin/galeria', label: 'Galeria', icon: Camera },
      { href: '/admin/eventos', label: 'Eventos', icon: CalendarDays },
      { href: '/admin/redes-sociais', label: 'Links Sociais', icon: Link2 },
      { href: '/admin/midia', label: 'Mídia', icon: ImageIcon },
    ],
  },
  {
    label: 'Marketing',
    items: [
      { href: '/admin/voluntarios', label: 'Voluntários', icon: Users },
      { href: '/admin/newsletter', label: 'Newsletter', icon: Mail },
    ],
  },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [clock, setClock] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('master');
  const [ip, setIp] = useState('***.***.***.***');
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    localStorage.setItem('admin-dark-mode', String(darkMode));
  }, [darkMode]);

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

  // Close mobile menu on navigation (handled in Link onClick via ref)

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

  const isDark = darkMode;
  const bg = isDark ? 'bg-[#0a0a0a]' : 'bg-gray-50';
  const sidebarBg = isDark ? 'bg-[#0a0a0a]' : 'bg-white';
  const cardBg = isDark ? 'bg-[#111]' : 'bg-white';
  const borderColor = isDark ? 'border-[#ff8608]/10' : 'border-gray-200';
  const textPrimary = isDark ? 'text-white' : 'text-gray-900';
  const textMuted = isDark ? 'text-gray-500' : 'text-gray-400';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-500';
  const hoverBg = isDark ? 'hover:bg-white/5' : 'hover:bg-gray-100';
  const activeBg = isDark ? 'bg-[#ff8608]/10' : 'bg-[#ff8608]/10';
  const securityBg = isDark ? 'bg-white/5' : 'bg-gray-50';
  const mainBg = isDark ? 'bg-[#0a0a0a]' : 'bg-gray-50';
  const securityBorder = isDark ? 'border-white/5' : 'border-gray-200';
  const sepColor = isDark ? 'bg-[#ff8608]/10' : 'bg-gray-200';
  const navText = isDark ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-700';

  return (
    <div className={`min-h-screen flex ${bg} ${isDark ? '' : 'text-gray-900'}`}>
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
                  <h1 className="font-bold text-sm leading-tight text-white">Adriano Fiúza</h1>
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
              <Shield className="w-3 h-3 text-[#628706]" />
              <span>Conexão segura</span>
            </div>
            <div className={`text-[11px] ${textMuted}`}>IP: {ip}</div>
            <div className={`text-[11px] ${textMuted}`}>Usuário: {username}</div>
            <div className={`text-[11px] ${textMuted}`}>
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
                <p className={`px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider ${textMuted}`}>
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive =
                    item.href === '/admin'
                      ? pathname === '/admin'
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;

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
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      {!collapsed && <span className="text-[13px]">{item.label}</span>}
                    </Link>
                  );

                  if (collapsed) {
                    return (
                      <Tooltip key={item.href} delayDuration={0}>
                        <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                        <TooltipContent
                          side="right"
                          className={isDark ? 'bg-[#1a1a1a] text-white border-[#ff8608]/20' : 'bg-white text-gray-900 border-gray-200 shadow-lg'}
                        >
                          {item.label}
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
          {/* Dark/Light toggle */}
          <Button
            variant="ghost"
            onClick={() => setDarkMode(!darkMode)}
            className={`w-full ${textSecondary} ${hoverBg} ${collapsed ? 'justify-center px-0' : 'justify-start'}`}
          >
            {darkMode ? <Sun className="w-4 h-4 flex-shrink-0" /> : <Moon className="w-4 h-4 flex-shrink-0" />}
            {!collapsed && <span className="ml-3 text-sm">{darkMode ? 'Modo Claro' : 'Modo Escuro'}</span>}
          </Button>
          <Button
            variant="ghost"
            onClick={logout}
            className={`w-full text-red-400 hover:text-red-300 hover:bg-red-500/10 ${collapsed ? 'justify-center px-0' : 'justify-start'}`}
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span className="ml-3 text-sm">Sair</span>}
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
        className={`flex-1 ${mainBg} transition-all duration-300 ${
          collapsed ? 'md:ml-16' : 'md:ml-64'
        }`}
      >
        <div className="p-4 md:p-6 lg:p-8" data-admin-theme={isDark ? 'dark' : 'light'}>
          {/* Desktop collapse toggle + theme indicator */}
          <div className="hidden md:flex justify-between items-center mb-4">
            <div />
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className={`w-8 h-8 ${textMuted} ${isDark ? 'border-gray-800 hover:border-[#ff8608]/30 hover:text-gray-300' : 'border-gray-200 hover:border-[#ff8608]/30 hover:text-gray-600'} bg-transparent`}
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
              <Button
                variant="outline"
                size="icon"
                className={`w-8 h-8 ${textMuted} ${isDark ? 'border-gray-800 hover:border-[#ff8608]/30 hover:text-gray-300' : 'border-gray-200 hover:border-[#ff8608]/30 hover:text-gray-600'} bg-transparent`}
                onClick={() => setCollapsed(!collapsed)}
              >
                <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
              </Button>
            </div>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
