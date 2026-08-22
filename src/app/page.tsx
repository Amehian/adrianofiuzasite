'use client';

import { useState, useEffect, useCallback, useRef, useMemo, createContext, useContext } from 'react';
import { ThemeToggle } from '@/components/site/ThemeToggle';
import {
  Menu,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  X,
  Instagram,
  Music,
  Volume2,
  ArrowLeft,
  ArrowUp,
  Download,
  Send,
  ExternalLink,
  Heart,
  Users,
  Globe,
  Shield,
  BookOpen,
  MessageCircle,
  MapPin,
  Phone,
  PhoneCall,
  Mail,
  FileText,
  Sparkles,
  Star,
  Clock,
  Quote,
  CalendarDays,
  ArrowRight,
  Play,
  BarChart3,
  Pause,
  Radio,
  Zap,
  TrendingUp,
  Award,
  Fingerprint,
  Mic2,
  Flag,
  Flame,
  ChevronLeft,
  HelpCircle,
  Image as ImageIcon,
  Calendar,
  MapPinned,
  Share2,
  Copy,
  Check,
  Eye,
  Video,
  Youtube,
  Facebook,
  Twitter,
  Link2,
  DollarSign,
  Landmark,
  CalendarCheck,
  UserCheck,
  MailCheck,
  ArrowRightLeft,
  Search,
  HandHeart,
  BookOpenCheck,
  CalendarClock,
  HeartHandshake,
  BellRing,
  AlertTriangle,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetClose,
  SheetDescription,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollProgress, RevealOnScroll } from '@/components/site/ScrollUtils';
import { PageTransition } from '@/components/site/PageTransition';
import { MusicPlayer } from '@/components/site/MusicPlayer';
import { BuzioSVG } from '@/components/icons/BuzioSVG';
import { AtabaqueSVG } from '@/components/icons/AtabaqueSVG';
import { BuziosSVG } from '@/components/icons/BuziosSVG';
import { DiversityOrbitSVG } from '@/components/icons/DiversityOrbitSVG';
import { BandeiraSVG } from '@/components/icons/BandeiraSVG';
import { ProfileIcon } from '@/components/icons/ProfileIcon';
import { projectsData, otherInitiatives } from '@/data/projects';
import { propostasData } from '@/data/propostas';
import { toast } from 'sonner';

type PageType = 'home' | 'projetos' | 'eixos' | 'participe';

interface SiteData {
  candidate: { id: string; name: string; photoUrl: string; bannerUrl: string; description: string; info: string } | null;
  proposals: Array<{ id: string; icon: string; title: string; message: string; items: string[]; order: number }>;
  trajectory: Array<{ id: string; year: string; title: string; description: string; imageUrl: string; order: number }>;
  voices: Array<{ id: string; name: string; role: string; quote: string; photoUrl: string; order: number }>;
  news: Array<{ id: string; title: string; content: string; imageUrl: string; date: string; order: number }>;
  gallery: Array<{ id: string; title: string; type: string; url: string; thumbnailUrl: string; caption: string; featured: boolean; order: number }>;
  events: Array<{ id: string; title: string; description: string; date: string; location: string; link: string; type: string; important: boolean; order: number }>;
  socialLinks: Array<{ id: string; platform: string; url: string; icon: string; label: string; order: number }>;
  projects: Array<{ id: string; title: string; description: string; category: string; icon: string; igLink: string; credits: string; images: string[]; order: number }>;
  otherInitiatives: string[];
  partners: Array<{ id: string; name: string; short: string; color: string; order: number }>;
  faqs: Array<{ id: string; question: string; answer: string; order: number }>;
  supporters: Array<{ id: string; name: string; message: string; photoUrl: string; donationLink: string; order: number }>;
  documents: Array<{ id: string; title: string; description: string; fileUrl: string; category: string; order: number }>;
  volunteerCount: number;
  donorCount: number;
  newsletterCount: number;
  settings: Record<string, any>;
}

const SiteDataContext = createContext<{
  candidatePhoto: string;
  candidateBanner: string;
  candidateName: string;
  proposals: typeof propostasData;
  timeline: typeof TIMELINE_DATA;
  voices: typeof TESTIMONIALS_DATA;
  news: typeof NEWS_DATA;
  faqs: typeof FAQ_DATA;
  gallery: typeof GALLERY_DATA;
  events: typeof EVENTS_DATA;
  partners: typeof PARTNERS_DATA;
  projects: typeof projectsData;
  otherInitiativesList: string[];
  supporters: typeof FALLBACK_SUPPORTERS;
  socialLinksList: { label: string; href: string; icon: React.ElementType }[];
  volunteerCount: number;
  donorCount: number;
} | null>(null);

const HERO_PHOTO_URL = '/candidato.jpg';

const TIMELINE_DATA = [
  { year: '2008', title: 'Raízes no Terreiro', description: 'Início do ativismo nas comunidades de terreiro de Paranoá, organizando eventos culturais e ações comunitárias.' },
  { year: '2012', title: 'INCLUA nasce', description: 'Criação do projeto INCLUA — promoção da inclusão social, cidadania e combate às desigualdades.' },
  { year: '2015', title: 'AFUANA — Vivências LGBTI+', description: 'Fundação do AFUANA, projeto de educação em direitos humanos com foco na população LGBTI+ de matriz africana.' },
  { year: '2018', title: 'KAFUA Teatro de Terreiro', description: 'Lançamento do KAFUA, projeto permanente de fortalecimento comunitário, cultura afro e teatro de terreiro.' },
  { year: '2020', title: 'Sambadeiras de Roda', description: 'Iniciativa de valorização do samba tradicional de roda, protagonismo feminino e preservação da memória afro.' },
  { year: '2022', title: 'Maracatu do Boiadeiro', description: 'Resgate da tradição cultural do Maracatu, unindo cultura afro-brasileira e figura do vaqueiro nordestino.' },
  { year: '2026', title: 'Candidato a Deputado Federal', description: 'Do Norte de Minas Gerais para o Brasil — projeto de nação que nasce das raízes, candidato pelo PSOL-DF, número 5001.' },
];

const TESTIMONIALS_DATA = [
  { name: 'Felipe Mendes', role: 'Taata Ndenge Meangunzo', quote: 'Adriano é um zelador de santo que nunca esqueceu de onde veio. Luta com amor, com fé e com a verdade.' },
  { name: 'Brenda Paixão', role: 'Muzenza Lukambila', quote: 'O projeto INCLUA mudou a vida de centenas de jovens na nossa comunidade. Adriano transforma palavras em ação.' },
  { name: 'Ana Cordeiro', role: 'Makota Ndalulo', quote: 'Pela primeira vez, temos um candidato que realmente entende as dores e os sonhos da periferia do DF.' },
  { name: 'Kallyel', role: 'Muzenza Kialukongo', quote: 'O AFUANA me mostrou que ser negro e LGBTI+ é motivo de orgulho, não de vergonha. Adriano abriu portas.' },
];

const NEWS_DATA = [
  { text: 'Adriano Fiúza participa de audiência pública sobre comunidades tradicionais de terreiro no DF', date: '15 Ago' },
  { text: 'Projeto INCLUA completa 12 anos de atuação com mais de 3.000 jovens impactados', date: '10 Ago' },
  { text: 'Campanha arrecada 5.000 assinaturas para pauta de direitos humanos no Congresso', date: '05 Ago' },
  { text: 'KAFUA Teatro de Terreiro apresenta nova temporada com espetáculo "Axé da Periferia"', date: '01 Ago' },
  { text: 'Adriano Fiúza recebe endorse de organizações LGBTI+ do Distrito Federal', date: '28 Jul' },
];

const FAQ_DATA = [
  { question: 'Por que Adriano Fiúza é candidato a Deputado Federal?', answer: 'Adriano Fiúza se candidata para dar voz às comunidades tradicionais de terreiro, juventude negra, população LGBTI+ e todos que historicamente foram marginalizados. Seu mandato nasce da periferia de Paranoá para transformar Brasília em uma capital mais justa e inclusiva.' },
  { question: 'Qual o número de Adriano Fiúza nas eleições?', answer: 'Adriano Fiúza é candidato pelo PSOL-DF com o número 5001. Este número carrega simbolismo: 5 representando os 5 elementos da natureza (terra, água, fogo, ar, axé), e 001 simbolizando o início de uma nova era na política brasileira.' },
  { question: 'Como posso apoiar a campanha?', answer: 'Existem várias formas de apoiar: inscreva-se como voluntário na seção Participe, compartilhe nossas propostas nas redes sociais, contribua financeiramente através do site euapoio.vc, participe dos eventos de campanha, e converse com amigos e familiares sobre nossas propostas.' },
  { question: 'Quais são as principais propostas da campanha?', answer: 'Nossa plataforma política se organiza em 5 eixos: (1) Comunidades Tradicionais de Terreiro, (2) Juventude Negra e Periferia, (3) Direitos LGBTI+ e Diversidade, (4) Cultura Afro-Brasileira como Patrimônio, e (5) Direitos Humanos e Segurança Pública. Cada eixo possui propostas concretas e executáveis.' },
  { question: 'Qual a diferença entre PSOL e os outros partidos?', answer: 'O PSOL (Partido Socialismo e Liberdade) se destaca por sua defesa intransigente dos direitos humanos, liberdade de orientação sexual e identidade de gênero, secularismo do Estado, e proteção dos territórios tradicionais. Não recebemos dinheiro de empresas, apenas de pessoas físicas.' },
  { question: 'Como funciona a doação eleitoral?', answer: 'Doações eleitorais podem ser feitas por pessoas físicas (cidadãos) através do site euapoio.vc/adrianofiuza. O valor máximo permitido por doador é de 10% dos rendimentos brutos do ano anterior. Empresas não podem doar para campanhas eleitorais.' },
];

const GALLERY_DATA = [
  { src: '/terreiro-sacerdote.png', alt: 'Ronaldo Adriano Fiúza Cardoso como sacerdote do Candomblé Angola em seu trono cerimonial', caption: 'Terreiro Kalla Muisu — Sacerdote Candomblé Angola', featured: true },
  { src: '/gallery/foto-01.png', alt: 'Momento da campanha de Adriano Fiúza', caption: 'Campanha — Adriano Fiúza 5001' },
  { src: '/terreiro-processao.png', alt: 'Procissão ritual do terreiro com membros da comunidade em vestes cerimoniais', caption: 'Procissão do Terreiro — Axé e Comunidade' },
  { src: '/gallery/foto-02.png', alt: 'Momento da campanha de Adriano Fiúza', caption: 'Caminhada — Pelo Norte de Minas' },
  { src: '/gallery/foto-03.png', alt: 'Momento da campanha de Adriano Fiúza', caption: 'Comunidade — Juntos Somos Mais Fortes' },
  { src: '/gallery/foto-04.png', alt: 'Momento da campanha de Adriano Fiúza', caption: 'Adriano Fiúza — Voz do Povo' },
  { src: '/gallery/foto-05.png', alt: 'Momento da campanha de Adriano Fiúza', caption: '5001 — PSOL-DF' },
];

const EVENTS_DATA = [
  { title: 'Adesivaço do Fiuza', date: '16 Ago 2026 — 07:30', location: 'Feira do Produtor — Paranoá', description: 'Amanhã! Venha participar do adesivaço e fortalecer nossa rede de apoio.', icon: Flag, type: 'campaign' as const, important: true as const },
];

const PARTNERS_DATA = [
  { name: 'Central de Movimentos Populares', short: 'CMP', color: '#ff8608' },
  { name: 'União Brasileira de Mulheres', short: 'UBM', color: '#628706' },
  { name: 'Movimento Negro Unificado', short: 'MNU', color: '#ff8608' },
  { name: 'PSOL Distrito Federal', short: 'PSOL-DF', color: '#628706' },
  { name: 'Coletivo INCLUA', short: 'INCLUA', color: '#ff8608' },
  { name: 'Federação de Associações de Terreiros', short: 'FAT', color: '#628706' },
  { name: 'Articulação LGBTI+ do DF', short: 'ALDF', color: '#ff8608' },
  { name: 'Rede Emancipa', short: 'Emancipa', color: '#628706' },
];

const FALLBACK_SUPPORTERS = [
  { nome: 'Ana Clara Silva', ra: 'Paranoá', area: 'Educação' },
  { nome: 'João Pedro Santos', ra: 'Taguatinga', area: 'Mobilização' },
  { nome: 'Maria Eduarda Oliveira', ra: 'Samambaia', area: 'Cultura' },
  { nome: 'Lucas Gabriel Ferreira', ra: 'Planaltina', area: 'Saúde' },
  { nome: 'Isabela Rodrigues Costa', ra: 'Gama', area: 'Direitos Humanos' },
  { nome: 'Pedro Henrique Almeida', ra: 'Sobradinho', area: 'Comunicação' },
  { nome: 'Gabriela Souza Lima', ra: 'Paranoá', area: 'Educação' },
  { nome: 'Matheus Vinícius Pereira', ra: 'Santa Maria', area: 'Mobilização' },
  { nome: 'Juliana Beatriz Campos', ra: 'Recanto das Emas', area: 'Jurídico' },
  { nome: 'Rafael Costa Mendes', ra: 'Brazlândia', area: 'Finanças' },
  { nome: 'Fernanda Aparecida Dias', ra: 'Paranoá', area: 'Saúde' },
  { nome: 'Carlos Eduardo Nascimento', ra: 'São Sebastião', area: 'Cultura' },
  { nome: 'Larissa Martins Vieira', ra: 'Taguatinga', area: 'Educação' },
  { nome: 'Bruno Leonardo Barbosa', ra: 'Paranoá', area: 'Mobilização' },
  { nome: 'Camila Rodrigues de Jesus', ra: 'Planaltina', area: 'Direitos Humanos' },
  { nome: 'Diego Felipe Araújo', ra: 'Gama', area: 'Comunicação' },
  { nome: 'Patrícia Alves Rocha', ra: 'Samambaia', area: 'Saúde' },
  { nome: 'Thiago Andrade Ribeiro', ra: 'Sobradinho', area: 'Educação' },
  { nome: 'Amanda Cristina Gomes', ra: 'Paranoá', area: 'Cultura' },
  { nome: 'Vinícius de Oliveira Melo', ra: 'Santa Maria', area: 'Mobilização' },
];

const NAV_LINKS = [
  { label: 'Início', page: 'home' as PageType, target: 'inicio' },
  { label: 'Quem Sou', page: 'home' as PageType, target: 'sobre' },
  { label: 'Propostas', page: 'home' as PageType, target: 'propostas' },
  { label: 'Eixos', page: 'eixos' as PageType, target: null },
  { label: 'Raízes', page: 'home' as PageType, target: 'cultura' },
  { label: 'Galeria', page: 'home' as PageType, target: 'galeria' },
  { label: 'Projetos', page: 'projetos' as PageType, target: null },
  { label: 'Participe', page: 'participe' as PageType, target: null },
  { label: 'Contato', page: 'home' as PageType, target: '__contact_dialog' },
];

/* ============================================================ */
/*  Star Field Background                                       */
/* ============================================================ */
// Simple deterministic hash for consistent SSR/CSR rendering
function seededRandom(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453125;
  const v = x - Math.floor(x);
  return Math.round(v * 10000) / 10000;
}

function StarField() {
  const stars = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        top: `${Math.round(seededRandom(i * 3 + 1) * 10000) / 100}%`,
        left: `${Math.round(seededRandom(i * 7 + 2) * 10000) / 100}%`,
        duration: `${(2 + Math.round(seededRandom(i * 5 + 3) * 100) / 100 * 4).toFixed(2)}s`,
        delay: `${(Math.round(seededRandom(i * 11 + 4) * 100) / 100 * 3).toFixed(2)}s`,
        larger: seededRandom(i * 13 + 5) > 0.7,
      })),
    []
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map((star) => (
        <div
          key={star.id}
          className={`star-particle ${star.larger ? 'larger' : ''}`}
          style={{
            top: star.top,
            left: star.left,
            '--duration': star.duration,
            '--delay': star.delay,
          } as React.CSSProperties}
          suppressHydrationWarning
        />
      ))}
    </div>
  );
}

/* ============================================================ */
/*  Election Countdown Timer                                     */
/* ============================================================ */
const ELECTION_DATE = new Date('2026-08-16T00:00:00-03:00');

function CountdownItem({ value, label }: { value: number; label: string }) {
  return (
    <div className="countdown-box flex flex-col items-center">
      <span className="countdown-digit c-text stat-number">
        {String(value).padStart(2, '0')}
      </span>
      <span className="c-text-40 text-[10px] sm:text-xs font-semibold mt-1 uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}

function ElectionCountdown() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const diff = Math.max(0, ELECTION_DATE.getTime() - now.getTime());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2 sm:gap-4">
      <div className="flex items-center gap-1.5 sm:gap-2 text-[#ff8608]">
        <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
        <span className="text-xs sm:text-sm font-bold tracking-wider">LANÇAMENTO DA CAMPANHA</span>
      </div>
      <div className="flex gap-1.5 sm:gap-2">
        <CountdownItem value={timeLeft.days} label="Dias" />
        <span className="c-text-30 font-display text-2xl self-start mt-2">:</span>
        <CountdownItem value={timeLeft.hours} label="Horas" />
        <span className="c-text-30 font-display text-2xl self-start mt-2">:</span>
        <CountdownItem value={timeLeft.minutes} label="Min" />
        <span className="c-text-30 font-display text-2xl self-start mt-2 hidden sm:block">:</span>
        <CountdownItem value={timeLeft.seconds} label="Seg" />
      </div>
    </div>
  );
}

const RA_OPTIONS = [
  'Plano Piloto',
  'Paranoá',
  'Taguatinga',
  'Samambaia',
  'Planaltina',
  'Sobradinho',
  'Gama',
  'Santa Maria',
  'São Sebastião',
  'Recanto das Emas',
  'Riacho Fundo',
  'Brazlândia',
  'Paranoá',
  'Núcleo Bandeirante',
  'Candangolândia',
  'Outro',
];

const AREA_OPTIONS = [
  'Educação',
  'Saúde',
  'Cultura',
  'Direitos Humanos',
  'Comunicação',
  'Mobilização',
  'Jurídico',
  'Finanças',
  'Outro',
];

const ABOUT_CARDS = [
  {
    title: 'Diversidade',
    description:
      'Celebramos a diversidade como força. Nosso projeto abraça todas as identidades, credos e orientações.',
    Icon: DiversityOrbitSVG,
  },
  {
    title: 'Cultura',
    description:
      'A cultura afro-brasileira é nosso DNA. Atabaque, samba, candomblé — resistência que se transforma em política.',
    Icon: AtabaqueSVG,
  },
  {
    title: 'Tradição',
    description:
      'Os terreiros são territórios de memória e espiritualidade. Defender o axé é defender o povo.',
    Icon: BuziosSVG,
  },
  {
    title: 'Inclusão',
    description:
      'LGBTI+, negro, mulher, juventude — ninguém fica para trás. Inclusão não é favor, é direito.',
    Icon: DiversityOrbitSVG,
  },
  {
    title: 'Resistência',
    description:
      'Da periferia para o Brasil. Nossa história é de luta, persistência e transformação social.',
    Icon: AtabaqueSVG,
  },
];

/* ============================================================ */
/*  Navbar                                                        */
/* ============================================================ */
function Navbar({
  currentPage,
  setCurrentPage,
  onContactOpen,
}: {
  currentPage: PageType;
  setCurrentPage: (p: PageType) => void;
  onContactOpen: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollPercent(Math.min((window.scrollY / docHeight) * 100, 100));
      }
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navigateTo = useCallback(
    (page: PageType, target: string | null) => {
      if (target === '__contact_dialog') {
        onContactOpen();
        setMobileOpen(false);
        return;
      }
      setCurrentPage(page);
      setMobileOpen(false);
      if (target && page === 'home') {
        setTimeout(() => {
          document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    },
    [setCurrentPage, onContactOpen]
  );

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'c-nav-scrolled backdrop-blur-md shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <button
            onClick={() => navigateTo('home', 'inicio')}
            className="flex items-center gap-2 group"
          >
            <span className="font-display c-text text-lg sm:text-xl tracking-wider">
              ADRIANO FIÚZA
            </span>
            <Badge
              className="bg-[#ff8608] text-white text-xs font-bold border-0 hover:bg-[#ff8608]"
            >
              5001
            </Badge>
          </button>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.label}
                onClick={() => navigateTo(link.page, link.target)}
                className={`nav-link-hover px-3 py-2 text-sm font-semibold transition-colors ${
                  currentPage === link.page
                    ? 'text-[#ff8608]'
                    : 'c-text-80 hover:c-text'
                }`}
              >
                {link.label}
              </button>
            ))}
            <ThemeToggle className="ml-2 c-text-80 hover:text-[#ff8608]" />
          </div>

          {/* Mobile controls */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle className="c-text-80 hover:text-[#ff8608]" />
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="c-text-80 hover:text-[#ff8608]">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="c-bg c-border-s w-72"
              >
                <SheetTitle className="c-text font-display text-lg tracking-wider">
                  ADRIANO FIÚZA
                </SheetTitle>
                <SheetDescription className="c-text-50 text-sm">
                  Navegue pelas seções do site
                </SheetDescription>
                <div className="flex flex-col gap-2 mt-8">
                  {NAV_LINKS.map((link) => (
                    <SheetClose asChild key={link.label}>
                      <button
                        onClick={() => navigateTo(link.page, link.target)}
                        className={`text-left px-4 py-3 rounded-lg text-sm font-semibold transition-colors ${
                          currentPage === link.page
                            ? 'bg-[#ff8608]/20 text-[#ff8608]'
                            : 'c-text-80 hover:c-bg-s hover:c-text'
                        }`}
                      >
                        {link.label}
                      </button>
                    </SheetClose>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      {/* Scroll progress bar */}
      <div
        className={`absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-[#ff8608] to-[#628706] transition-opacity duration-300 ${scrolled ? 'opacity-100' : 'opacity-0'}`}
        style={{ width: `${scrollPercent}%` }}
      />
    </nav>
  );
}

/* ============================================================ */
/*  Hero Section                                                 */
/* ============================================================ */
function HeroSection({ setCurrentPage }: { setCurrentPage: (p: PageType) => void }) {
  const ctx = useContext(SiteDataContext);
  const photo = ctx?.candidatePhoto || HERO_PHOTO_URL;
  const navigateTo = (page: PageType, target?: string) => {
    setCurrentPage(page);
    if (target) {
      setTimeout(() => {
        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const buzioPositions = [
    { top: '10%', left: '15%', delay: '0s', duration: '4s', size: 'w-6 h-8' },
    { top: '20%', right: '10%', delay: '1s', duration: '6s', size: 'w-5 h-7' },
    { bottom: '25%', left: '8%', delay: '0.5s', duration: '5s', size: 'w-7 h-9' },
    { bottom: '15%', right: '15%', delay: '2s', duration: '7s', size: 'w-5 h-6' },
    { top: '45%', left: '5%', delay: '1.5s', duration: '8s', size: 'w-4 h-6' },
  ];

  return (
    <section
      id="inicio"
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, var(--c-bg) 40%, var(--c-bg-s) 100%)',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Decorative gradient orbs */}
      <div className="absolute top-20 right-10 w-96 h-96 bg-[#ff8608]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-10 w-80 h-80 bg-[#628706]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#ff8608]/3 rounded-full blur-[100px] pointer-events-none" />

      {/* Animated starfield */}
      <StarField />

      {/* Floating buzios */}
      {buzioPositions.map((pos, i) => (
        <div
          key={i}
          className={`absolute ${pos.size} text-[#ff8608]/30 hidden md:block pointer-events-none`}
          style={{
            top: pos.top,
            left: pos.left,
            right: pos.right,
            bottom: pos.bottom,
            animation: `twinkle ${pos.duration} ease-in-out ${pos.delay} infinite`,
          }}
        >
          <BuzioSVG className="w-full h-full" />
        </div>
      ))}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 pt-32 md:pt-20 w-full">
        {/* Centered layout */}
        <div className="flex flex-col items-center text-center gap-8 z-10">
          {/* Photo with orbits - centered */}
          <div className="flex items-center justify-center shrink-0 w-56 h-56 sm:w-72 sm:h-72 lg:w-80 lg:h-80">
            <div className="relative w-full h-full">
              {/* Orbit rings - centered with transform-origin */}
              <div
                className="absolute rounded-full border-2 border-dashed border-[#ff8608]/30"
                style={{
                  top: '50%', left: '50%',
                  width: '115%', height: '115%',
                  transform: 'translate(-50%, -50%)',
                  animation: 'spin-slow 20s linear infinite',
                  transformOrigin: 'center center',
                  willChange: 'transform',
                }}
              />
              <div
                className="absolute rounded-full border border-dashed border-[#628706]/30"
                style={{
                  top: '50%', left: '50%',
                  width: '135%', height: '135%',
                  transform: 'translate(-50%, -50%)',
                  animation: 'spin-reverse 25s linear infinite',
                  transformOrigin: 'center center',
                  willChange: 'transform',
                }}
              />
              <div
                className="absolute rounded-full border border-dashed border-[#ff8608]/15"
                style={{
                  top: '50%', left: '50%',
                  width: '155%', height: '155%',
                  transform: 'translate(-50%, -50%)',
                  animation: 'spin-slow 30s linear infinite',
                  transformOrigin: 'center center',
                  willChange: 'transform',
                }}
              />

              {/* Photo */}
              <div
                className="absolute inset-0 rounded-full overflow-hidden border-4 border-[#ff8608]/50 hero-photo-glow hero-vignette"
                style={{ animation: 'pulse-shadow 3s ease-in-out infinite' }}
              >
                <img
                  src={photo}
                  alt="Adriano Fiúza - Candidato a Deputado Federal"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>
          </div>

          {/* Text content */}
          <div className="space-y-6">
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl c-text leading-tight hero-text-glow">
              ADRIANO{' '}
              <span className="gradient-text">FIÚZA</span>
            </h1>
            <p className="text-xl sm:text-2xl font-semibold c-text-80">
              5001 | Deputado Federal
            </p>
            <Badge className="bg-[#628706] text-white text-sm px-4 py-1 border-0 hover:bg-[#628706]">
              PSOL-DF
            </Badge>
            <p className="c-text-70 text-base sm:text-lg max-w-xl mx-auto leading-relaxed font-sans">
              Uma voz que emerge do coração do Norte de Minas Gerais. Levando a força do atabaque, a sabedoria dos búzios e a resistência do nosso povo para a Câmara Federal. Política com identidade, raiz e transformação.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center">
              <Button
                onClick={() => navigateTo('home', 'propostas')}
                className="bg-[#ff8608] hover:bg-[#e07707] text-white font-bold px-8 py-6 text-base rounded-lg transition-all hover:scale-105 hover:shadow-lg hover:shadow-[#ff8608]/30 glow-accent"
              >
                Conheça as Propostas
              </Button>
              <Button
                onClick={() => navigateTo('participe')}
                variant="outline"
                className="border-[#ff8608]/60 text-[#ff8608] hover:bg-[#ff8608]/15 hover:border-[#ff8608] font-bold px-8 py-6 text-base rounded-lg transition-all"
              >
                Participe
              </Button>
            </div>
            {/* Election Countdown */}
            <div className="pt-4 hidden sm:block">
              <ElectionCountdown />
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 c-text-50"
        style={{ animation: 'bounce 2s infinite' }}
      >
        <span className="text-xs font-semibold tracking-widest uppercase">Role para baixo</span>
        <ChevronDown className="h-6 w-6" />
      </div>
    </section>
  );
}

/* ============================================================ */
/*  About Section                                                */
/* ============================================================ */
function AboutSection() {
  const [bioExpanded, setBioExpanded] = useState(false);
  return (
    <section id="sobre" className="py-20 px-4 sm:px-6 lg:px-8 c-bg">
      <div className="max-w-7xl mx-auto">
      {/* Decorative top divider */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#ff8608]/20 to-transparent" />
        <RevealOnScroll>
          <div className="text-center mb-16">
            <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 mb-4 px-3">
              CONHEÇA O CANDIDATO
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Ronaldo Adriano Fiúza Cardoso
            </h2>
            <p className="c-text-60 text-sm sm:text-base max-w-2xl mx-auto">
              5001 | Deputado Federal — PSOL-DF
            </p>
            <div className="w-24 h-1 bg-[#ff8608] mx-auto rounded-full mt-4" />
          </div>

          {/* Full Bio Section */}
          <div className="max-w-4xl mx-auto mb-16">
            <RevealOnScroll delay={100}>
              <Card className="glass-card-deep hover:border-[#ff8608]/30 transition-all duration-500">
                <CardContent className="p-6 sm:p-8 lg:p-10 space-y-6">
                  {/* Origin */}
                  <div className="flex items-start gap-4">
                    <div className="shrink-0 mt-1 w-10 h-10 rounded-full bg-[#ff8608]/15 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-[#ff8608]" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg c-text mb-2">Norte de Minas Gerais</h3>
                      <p className="c-text-70 text-base sm:text-lg leading-relaxed">
                        Nascido e criado no norte de Minas Gerais, Ronaldo Adriano Fiúza Cardoso traz consigo a força de suas origens e os valores construídos na convivência comunitária, na solidariedade e no respeito às pessoas. Sua história é marcada pela superação, pelo compromisso com o bem coletivo e pela convicção de que o conhecimento, a cultura e a inclusão social são instrumentos capazes de transformar vidas.
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-white/5" />

                  {/* Projects */}
                  <div className="flex items-start gap-4">
                    <div className="shrink-0 mt-1 w-10 h-10 rounded-full bg-[#ff8608]/15 flex items-center justify-center">
                      <Heart className="w-5 h-5 text-[#ff8608]" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg c-text mb-2">Projetos e Iniciativas</h3>
                      <p className="c-text-70 text-base sm:text-lg leading-relaxed">
                        Ao longo de sua trajetória, dedicou-se à construção de iniciativas voltadas ao fortalecimento das comunidades e à promoção da cidadania. Idealizou e apoiou projetos como INCLUA, AFUANA, Sambadeira de Rodas e KAFUA, ações que nasceram do compromisso com a valorização da diversidade, da cultura afro-brasileira e da inclusão social. Esses projetos têm como propósito ampliar oportunidades, fortalecer vínculos comunitários e contribuir para o desenvolvimento social do Distrito Federal, levando dignidade, pertencimento e novas perspectivas para milhares de pessoas.
                      </p>
                    </div>
                  </div>

                  {/* Expandable section */}
                  {bioExpanded && (
                    <>
                      <div className="border-t border-white/5" />

                      {/* Candomblé */}
                      <div className="flex items-start gap-4">
                        <div className="shrink-0 mt-1 w-10 h-10 rounded-full bg-[#ff8608]/15 flex items-center justify-center">
                          <BuziosSVG className="w-5 h-5 text-[#ff8608]" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-display text-lg c-text mb-2">Sacerdote Candomblé Angola</h3>
                          <p className="c-text-70 text-base sm:text-lg leading-relaxed">
                            Sacerdote da tradição Candomblé Angola, Adriano também exerce uma importante liderança comunitária por meio de seu terreiro — <span className="text-[#ff8608] font-semibold">Kalla Muisu</span> — espaço que vai além da espiritualidade. O local tornou-se referência em acolhimento, preservação da cultura ancestral, combate à intolerância religiosa e promoção de ações sociais voltadas às famílias e às pessoas em situação de vulnerabilidade. Para ele, a fé caminha lado a lado com a responsabilidade de servir à comunidade, promovendo o respeito, a solidariedade e o fortalecimento dos laços sociais.
                          </p>
                          {/* Terreiro photo inline */}
                          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="relative rounded-lg overflow-hidden group/img">
                              <img
                                src="/terreiro-sacerdote.png"
                                alt="Sacerdote Ronaldo Adriano Fiúza Cardoso em trono cerimonial no terreiro"
                                className="w-full h-48 sm:h-56 object-cover transition-transform duration-500 group-hover/img:scale-105"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                              <p className="absolute bottom-2 left-3 text-white/90 text-xs font-medium">Kalla Muisu — Cadeira de Axé</p>
                            </div>
                            <div className="relative rounded-lg overflow-hidden group/img">
                              <img
                                src="/terreiro-processao.png"
                                alt="Procissão ritual do terreiro Kalla Muisu"
                                className="w-full h-48 sm:h-56 object-cover transition-transform duration-500 group-hover/img:scale-105"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                              <p className="absolute bottom-2 left-3 text-white/90 text-xs font-medium">Procissão do Terreiro — Axé e Comunidade</p>
                            </div>
                          </div>
                          {/* Instagram link */}
                          <div className="mt-3 flex items-center gap-2">
                            <a
                              href="https://www.instagram.com/manzokallamuisu/"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[#ff8608]/80 hover:text-[#ff8608] text-xs font-medium transition-colors"
                            >
                              <Instagram className="w-4 h-4" />
                              @manzokallamuisu
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-white/5" />

                      {/* Vision */}
                      <div className="flex items-start gap-4">
                        <div className="shrink-0 mt-1 w-10 h-10 rounded-full bg-[#ff8608]/15 flex items-center justify-center">
                          <Eye className="w-5 h-5 text-[#ff8608]" />
                        </div>
                        <div>
                          <h3 className="font-display text-lg c-text mb-2">Visão e Compromisso</h3>
                          <p className="c-text-70 text-base sm:text-lg leading-relaxed">
                            Sua atuação é pautada na defesa dos deveres e dos saberes, compreendendo que o desenvolvimento de uma sociedade passa pelo acesso à educação, à cultura, à cidadania e às oportunidades. Essa visão orienta seu trabalho na construção de políticas públicas mais humanas, inclusivas e comprometidas com quem mais precisa.
                          </p>
                          <p className="c-text-70 text-base sm:text-lg leading-relaxed mt-4">
                            Com sólida experiência na gestão pública e uma trajetória construída junto às comunidades, Ronaldo Adriano Fiúza Cardoso reúne conhecimento técnico, sensibilidade social e capacidade de diálogo para representar os interesses da população. Sua atuação busca unir desenvolvimento econômico, justiça social, valorização da diversidade cultural e fortalecimento das políticas de inclusão.
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-white/5" />

                      {/* Mission */}
                      <div className="flex items-start gap-4">
                        <div className="shrink-0 mt-1 w-10 h-10 rounded-full bg-[#ff8608]/15 flex items-center justify-center">
                          <Sparkles className="w-5 h-5 text-[#ff8608]" />
                        </div>
                        <div>
                          <h3 className="font-display text-lg c-text mb-2">Uma Missão de Vida</h3>
                          <p className="c-text-70 text-base sm:text-lg leading-relaxed">
                            Mais do que uma trajetória profissional, Ronaldo carrega uma missão: construir pontes entre o poder público e a sociedade, transformando experiências de vida em políticas que gerem oportunidades, reduzam desigualdades e promovam dignidade. É essa história de compromisso com as pessoas que fundamenta seu nome como uma liderança preparada para contribuir com o futuro do Distrito Federal e do Brasil.
                          </p>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Toggle button */}
                  <div className="pt-2 flex justify-center">
                    <Button
                      variant="ghost"
                      onClick={() => setBioExpanded(!bioExpanded)}
                      className="text-[#ff8608] hover:text-[#ff8608]/80 hover:bg-[#ff8608]/10 gap-2 text-sm font-medium"
                    >
                      {bioExpanded ? (
                        <><ChevronUp className="w-4 h-4" /> Resumir biografia</>
                      ) : (
                        <><ChevronDown className="w-4 h-4" /> Ler biografia completa</>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </RevealOnScroll>
          </div>
        </RevealOnScroll>

        {/* Info Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ABOUT_CARDS.map((card, i) => (
            <RevealOnScroll key={card.title} delay={i * 100}>
              <Card className="glass-card-deep card-hover-tilt card-shine hover:border-[#ff8608]/40 transition-all duration-500 h-full group">
                <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                  <div className="text-[#ff8608] group-hover:scale-110 transition-transform duration-300">
                    <card.Icon className="w-16 h-16" />
                  </div>
                  <h3 className="font-display text-xl c-text tracking-wider">
                    {card.title}
                  </h3>
                  <p className="c-text-60 text-sm leading-relaxed">
                    {card.description}
                  </p>
                </CardContent>
              </Card>
            </RevealOnScroll>
          ))}
        </div>

        {/* Mission statement */}
        <RevealOnScroll>
          <div className="mt-16 max-w-3xl mx-auto">
            <Card className="glass-card border-l-4 border-l-[#ff8608] border-t-0 border-r-0 border-b-0 hover:shadow-xl hover:shadow-[#ff8608]/10 transition-all duration-500">
              <CardContent className="p-8 text-center">
                <p className="c-text-80 text-base sm:text-lg italic leading-relaxed">
                  &ldquo;Do Norte de Minas Gerais para o Brasil. Nosso mandato nasce do povo e para o povo. Cada proposta, cada projeto, cada luta é um compromisso com as comunidades tradicionais, a juventude negra, as mulheres, a população LGBTI+ e todos que resistem todos os dias. Vamos juntos!&rdquo;
                </p>
                <p className="text-[#ff8608] font-semibold mt-4">
                  — Ronaldo Adriano Fiúza Cardoso
                </p>
              </CardContent>
            </Card>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Campaign Banner Section                                       */
/* ============================================================ */
function CampaignBannerSection() {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 c-bg-s relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#ff8608]/20 to-transparent" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#628706]/20 to-transparent" />
      <div className="max-w-5xl mx-auto relative z-10">
        <RevealOnScroll>
          <div className="text-center mb-10">
            <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 mb-4 px-3">
              MATERIAL DE CAMPANHA
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Banner <span className="gradient-text">Oficial</span>
            </h2>
            <p className="c-text-60 max-w-2xl mx-auto text-base">
              Use e compartilhe nosso banner oficial de campanha. Juntos somos mais fortes!
            </p>
            <div className="w-24 h-1 bg-[#ff8608] mx-auto rounded-full mt-4" />
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={150}>
          <div className="relative group cursor-pointer" onClick={() => {
            const a = document.createElement('a');
            a.href = '/campaign-banner.png';
            a.download = 'Adriano_Fiuza_5001_Banner.png';
            a.click();
          }}>
            <img
              src="/campaign-banner.png"
              alt="Banner oficial de campanha — Adriano Fiúza 5001 Deputado Federal PSOL-DF"
              className="w-full rounded-2xl shadow-2xl shadow-black/30 border border-white/10 group-hover:shadow-[#ff8608]/20 transition-all duration-500 group-hover:scale-[1.01]"
              loading="eager"
            />
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
              <div className="flex items-center gap-2 bg-[#ff8608] text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg shadow-[#ff8608]/30 group-hover:scale-105 transition-transform">
                <Download className="h-4 w-4" />
                <span>Baixar Banner</span>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={250}>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
            <p className="c-text-50 text-sm">
              Compartilhe o banner nas redes sociais
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  const url = encodeURIComponent(window.location.origin + '/banner-campanha.png');
                  window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'noopener');
                }}
                className="w-10 h-10 rounded-full border border-white/10 bg-white/5 hover:bg-[#1877F2]/20 hover:border-[#1877F2]/40 text-[#1877F2] transition-all flex items-center justify-center"
                aria-label="Compartilhar no Facebook"
              >
                <Instagram className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  const text = encodeURIComponent('Conheça a campanha de Adriano Fiúza 5001 - PSOL-DF! 🗳️ #AdrianoFiuza5001 #PSOLDF');
                  window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank', 'noopener');
                }}
                className="w-10 h-10 rounded-full border border-white/10 bg-white/5 hover:bg-[#1DA1F2]/20 hover:border-[#1DA1F2]/40 text-[#1DA1F2] transition-all flex items-center justify-center"
                aria-label="Compartilhar no Twitter"
              >
                <ExternalLink className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: 'Adriano Fiúza 5001 - PSOL-DF',
                      text: 'Conheça a campanha de Adriano Fiúza para Deputado Federal!',
                      url: window.location.origin,
                    });
                  }
                }}
                className="w-10 h-10 rounded-full border border-white/10 bg-white/5 hover:bg-[#25D366]/20 hover:border-[#25D366]/40 text-[#25D366] transition-all flex items-center justify-center"
                aria-label="Compartilhar via WhatsApp"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Propostas Section                                            */
/* ============================================================ */
function PropostasSection() {
  const ctx = useContext(SiteDataContext);
  const activeProposals = ctx?.proposals || propostasData;
  return (
    <section id="propostas" className="relative py-20 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: '#628706' }}>
      <div className="zigzag-divider absolute top-0 left-0 right-0" />
      <div className="max-w-4xl mx-auto">
        <RevealOnScroll>
          <div className="text-center mb-12">
            <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 mb-4 px-3">
              PLATAFORMA POLÍTICA
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Nossas Propostas
            </h2>
            <div className="w-24 h-1 bg-[#ff8608] mx-auto rounded-full" />
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={200}>
          <Accordion type="single" collapsible defaultValue="item-0" className="space-y-3">
            {activeProposals.map((proposta, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="border-0 rounded-lg overflow-hidden"
              >
                <AccordionTrigger className="c-bg hover:c-bg-s hover:no-underline c-text px-6 py-5 rounded-lg transition-colors data-[state=open]:c-bg-s data-[state=open]:rounded-b-none [&[data-state=open]>svg]:text-[#ff8608]">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl" role="img" aria-label={proposta.title}>
                      {proposta.icon}
                    </span>
                    <span className="font-display text-base sm:text-lg tracking-wider text-left">
                      {proposta.title}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="c-bg-s px-6 pb-6 pt-2 rounded-b-lg">
                  <p className="c-text-80 text-sm sm:text-base mb-4 italic">
                    {proposta.message}
                  </p>
                  <ul className="space-y-3">
                    {Array.isArray(proposta.items) ? proposta.items.map((item: string, j: number) => (
                      <li
                        key={j}
                        className="flex items-start gap-3 c-text-70 text-sm"
                      >
                        <span className="text-[#ff8608] mt-1 shrink-0">
                          <ChevronUp className="h-3 w-3 rotate-180" />
                        </span>
                        <span>{item}</span>
                      </li>
                    )) : null}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </RevealOnScroll>
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Cultura Section                                              */
/* ============================================================ */
function CulturaSection() {
  return (
    <section id="cultura" className="py-20 px-4 sm:px-6 lg:px-8 c-bg relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#ff8608]/20 to-transparent" />

      <div className="max-w-7xl mx-auto">
        <RevealOnScroll>
          <div className="text-center mb-16">
            <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 mb-4 px-3">
              NOSSA HISTÓRIA
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Raízes e Identidade
            </h2>
            <div className="w-24 h-1 bg-[#ff8608] mx-auto rounded-full" />
          </div>
        </RevealOnScroll>

        {/* SVG Cultural Elements */}
        <RevealOnScroll>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 mb-16">
            <div className="text-[#ff8608]/70 hover:text-[#ff8608] transition-colors">
              <AtabaqueSVG width={100} height={150} />
            </div>
            <div className="text-[#ff8608]/70 hover:text-[#ff8608] transition-colors">
              <BuziosSVG className="w-24 h-24" />
            </div>
            <div className="text-[#ff8608]/70 hover:text-[#ff8608] transition-colors">
              <BandeiraSVG className="w-28 h-20" />
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={150}>
          <div className="max-w-3xl mx-auto text-center space-y-6 mb-16">
            <p className="c-text-70 text-base sm:text-lg leading-relaxed">
              A cultura afro-brasileira não é apenas patrimônio — é resistência viva.
              Dos atabaques que marcam o ritmo do samba aos terreiros que guardam a
              memória dos ancestrais, cada expressão cultural carrega em si a luta
              por reconhecimento, dignidade e justiça.
            </p>
            <p className="c-text-70 text-base sm:text-lg leading-relaxed">
              Nossa campanha celebra essa herança. Acreditamos que a cultura é
              ferramenta de transformação social, e que valorizar nossas raízes é
              construir um Brasil mais justo e plural.
            </p>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Projects Page                                                */
/* ============================================================ */
function ProjectCard({ project }: { project: (typeof projectsData)[0] }) {
  const [currentImg, setCurrentImg] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startAutoAdvance = useCallback(() => {
    intervalRef.current = setInterval(() => {
      setCurrentImg((prev) => (prev + 1) % project.images.length);
    }, 1000);
  }, [project.images.length]);

  const stopAutoAdvance = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  return (
    <Card className="c-bg-s border-[#ff8608]/20 hover:border-[#ff8608]/50 transition-all duration-300 hover:shadow-lg hover:shadow-[#ff8608]/10 overflow-hidden h-full flex flex-col card-shine card-hover-tilt">
      {/* Image carousel area */}
      <div
        className="relative h-48 sm:h-56 overflow-hidden"
        onMouseEnter={startAutoAdvance}
        onMouseLeave={stopAutoAdvance}
      >
        {project.images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt={`${project.title} - imagem ${i + 1}`}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              i === currentImg ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        {/* Image indicators */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
          {project.images.map((_, i) => (
            <span
              key={i}
              className={`w-2 h-2 rounded-full transition-all ${
                i === currentImg ? 'bg-[#ff8608] w-4' : 'bg-foreground/30'
              }`}
            />
          ))}
        </div>
      </div>

      <CardContent className="p-5 flex flex-col flex-1 gap-4">
        {/* Header with icon and title */}
        <div className="flex items-start gap-3">
          <ProfileIcon src={project.icon} fallback={project.title.charAt(0)} />
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-lg c-text tracking-wider leading-tight">
              {project.title}
            </h3>
          </div>
        </div>

        <p className="c-text-60 text-sm leading-relaxed flex-1">
          {project.description}
        </p>

        {project.credits && (
          <p className="c-text-40 text-xs italic">{project.credits}</p>
        )}

        {/* Instagram link */}
        <Button
          asChild
          className="bg-[#ff8608] hover:bg-[#e07707] text-white font-bold self-start gap-2"
        >
          <a href={project.igLink} target="_blank" rel="noopener noreferrer">
            <Instagram className="h-4 w-4" />
            Ver no Instagram
            <ExternalLink className="h-3 w-3" />
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}

function ProjectsPage({ setCurrentPage }: { setCurrentPage: (p: PageType) => void }) {
  const ctx = useContext(SiteDataContext);
  const activeProjects = ctx?.projects || projectsData;
  const activeOtherInitiatives = ctx?.otherInitiativesList || otherInitiatives;
  return (
    <div className="min-h-screen c-bg pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <RevealOnScroll>
          <div className="mb-12">
            <Button
              variant="ghost"
              onClick={() => setCurrentPage('home')}
              className="c-text-60 hover:text-[#ff8608] mb-6 gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Projetos e Cultura
            </h1>
            <div className="w-24 h-1 bg-[#ff8608] rounded-full" />
          </div>
        </RevealOnScroll>

        {/* Other initiatives tags */}
        <RevealOnScroll delay={100}>
          <div className="mb-10 flex flex-wrap items-center gap-3">
            <span className="c-text-50 text-sm font-semibold">Outras iniciativas:</span>
            {activeOtherInitiatives.map((init) => (
              <Badge
                key={init}
                className="c-bg-s text-[#ff8608] border border-[#ff8608]/30 hover:c-bg-s font-semibold"
              >
                {init}
              </Badge>
            ))}
          </div>
        </RevealOnScroll>

        {/* Projects grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeProjects.map((project, i) => (
            <RevealOnScroll key={project.title} delay={i * 100}>
              <ProjectCard project={project} />
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================ */
/*  Eixos Page                                                   */
/* ============================================================ */
function EixosPage({ setCurrentPage }: { setCurrentPage: (p: PageType) => void }) {
  const ctx = useContext(SiteDataContext);
  const activeProposals = ctx?.proposals || propostasData;
  return (
    <div className="min-h-screen c-bg pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <RevealOnScroll>
          <div className="mb-12">
            <Button
              variant="ghost"
              onClick={() => setCurrentPage('home')}
              className="c-text-60 hover:text-[#ff8608] mb-6 gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Eixos de Luta
            </h1>
            <div className="w-24 h-1 bg-[#ff8608] rounded-full" />
          </div>
        </RevealOnScroll>

        <div className="space-y-8">
          {activeProposals.map((proposta, i) => (
            <RevealOnScroll key={proposta.title} delay={i * 100}>
              <Card className="c-bg-s glass-card-deep card-shine card-hover-tilt border-[#ff8608]/20 hover:border-[#ff8608]/50 transition-all duration-300 hover:shadow-lg hover:shadow-[#ff8608]/10 overflow-hidden">
                <CardContent className="p-6 sm:p-8">
                  <div className="flex items-start gap-4 mb-6">
                    <span className="text-4xl" role="img" aria-label={proposta.title}>
                      {proposta.icon}
                    </span>
                    <div>
                      <h2 className="font-display text-xl sm:text-2xl c-text tracking-wider">
                        {proposta.title}
                      </h2>
                      <p className="c-text-60 text-sm sm:text-base italic mt-2 leading-relaxed">
                        {proposta.message}
                      </p>
                    </div>
                  </div>
                  <ul className="space-y-4">
                    {Array.isArray(proposta.items) ? proposta.items.map((item: string, j: number) => (
                      <li
                        key={j}
                        className="flex items-start gap-3 c-text-70 text-sm sm:text-base"
                      >
                        <span className="bg-[#ff8608]/20 text-[#ff8608] rounded-full p-1 mt-0.5 shrink-0">
                          <ChevronUp className="h-3 w-3 rotate-180" />
                        </span>
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    )) : null}
                  </ul>
                </CardContent>
              </Card>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================ */
/*  Participe Page                                               */
/* ============================================================ */
function ParticipePage({ setCurrentPage }: { setCurrentPage: (p: PageType) => void }) {
  const [formData, setFormData] = useState({
    nome: '',
    whatsapp: '',
    ra: '',
    area: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [totalVolunteers, setTotalVolunteers] = useState<number | null>(null);

  // Fetch total volunteer count on mount
  useEffect(() => {
    fetch('/api/volunteers')
      .then((r) => r.json())
      .then((data) => setTotalVolunteers(data.total))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/volunteers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setSubmitted(true);
        toast.success('Inscrição registrada com sucesso! Entraremos em contato em breve.');
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao enviar inscrição.');
      }
    } catch {
      toast.error('Erro de conexão. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen c-bg pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <RevealOnScroll>
          <div className="mb-12">
            <Button
              variant="ghost"
              onClick={() => setCurrentPage('home')}
              className="c-text-60 hover:text-[#ff8608] mb-6 gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Junte-se à Nossa Rede de Apoio!
            </h1>
            <div className="flex items-center gap-4">
              <div className="w-24 h-1 bg-[#ff8608] rounded-full" />
              {totalVolunteers !== null && (
                <Badge className="bg-[#628706] c-text text-xs font-bold border-0 px-3 py-1 animate-pulse-once">
                  <Users className="h-3 w-3 inline mr-1" />
                  {totalVolunteers} {totalVolunteers === 1 ? 'inscrito' : 'inscritos'}
                </Badge>
              )}
            </div>
          </div>
        </RevealOnScroll>

        {/* Volunteer Form */}
        <RevealOnScroll delay={100}>
          <Card className="c-bg-s border-[#ff8608]/20 mb-10">
            <CardContent className="p-6 sm:p-8">
              {submitted ? (
                <div className="text-center py-8 space-y-4">
                  <div className="text-[#628706]">
                    <Heart className="h-16 w-16 mx-auto" />
                  </div>
                  <h3 className="font-display text-2xl c-text tracking-wider">
                    Obrigado!
                  </h3>
                  <p className="c-text-70">
                    Sua inscrição foi registrada. Em breve entraremos em contato.
                  </p>
                  <Button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ nome: '', whatsapp: '', ra: '', area: '' });
                    }}
                    className="bg-[#ff8608] hover:bg-[#e07707] text-white font-bold"
                  >
                    Enviar outra inscrição
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="nome" className="c-text-80 font-semibold">
                      Nome
                    </Label>
                    <Input
                      id="nome"
                      placeholder="Seu nome completo"
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                      required
                      className="c-bg border-[#ff8608]/20 c-text placeholder:c-text-30 focus:border-[#ff8608] form-input-campaign"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="whatsapp" className="c-text-80 font-semibold">
                      WhatsApp
                    </Label>
                    <Input
                      id="whatsapp"
                      placeholder="(61) 99999-9999"
                      type="tel"
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      required
                      className="c-bg border-[#ff8608]/20 c-text placeholder:c-text-30 focus:border-[#ff8608] form-input-campaign"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="c-text-80 font-semibold">RA (Região Administrativa)</Label>
                    <Select
                      value={formData.ra}
                      onValueChange={(v) => setFormData({ ...formData, ra: v })}
                      required
                    >
                      <SelectTrigger className="w-full c-bg border-[#ff8608]/20 c-text data-[placeholder]:c-text-30 focus:border-[#ff8608]">
                        <SelectValue placeholder="Selecione sua RA" />
                      </SelectTrigger>
                      <SelectContent className="c-bg-s border-[#ff8608]/20">
                        {RA_OPTIONS.map((ra) => (
                          <SelectItem key={ra} value={ra} className="c-text-80 focus:c-text focus:bg-[#ff8608]/20">
                            {ra}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="c-text-80 font-semibold">Área de Atuação</Label>
                    <Select
                      value={formData.area}
                      onValueChange={(v) => setFormData({ ...formData, area: v })}
                      required
                    >
                      <SelectTrigger className="w-full c-bg border-[#ff8608]/20 c-text data-[placeholder]:c-text-30 focus:border-[#ff8608]">
                        <SelectValue placeholder="Selecione sua área" />
                      </SelectTrigger>
                      <SelectContent className="c-bg-s border-[#ff8608]/20">
                        {AREA_OPTIONS.map((area) => (
                          <SelectItem key={area} value={area} className="c-text-80 focus:c-text focus:bg-[#ff8608]/20">
                            {area}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#ff8608] hover:bg-[#e07707] text-white font-bold py-6 text-base gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <span className="inline-flex items-center gap-2">
                        <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Enviando...
                      </span>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Enviar Inscrição
                      </>
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </RevealOnScroll>

        {/* WhatsApp CTA */}
        <RevealOnScroll delay={200}>
          <Card className="bg-[#628706] border-0 mb-10">
            <CardContent className="p-6 sm:p-8 text-center space-y-4">
              <Users className="h-12 w-12 c-text-80 mx-auto" />
              <h3 className="font-display text-xl sm:text-2xl c-text tracking-wider">
                Entre no nosso grupo de WhatsApp
              </h3>
              <p className="c-text-80 text-sm sm:text-base">
                Faça parte da rede de apoio e receba atualizações da campanha diretamente no seu WhatsApp.
              </p>
              <Button
                asChild
                className="bg-background text-[#628706] hover:bg-background/90 font-bold px-8 py-6 text-base gap-2 border border-[#628706]/20"
              >
                <a
                  href="https://chat.whatsapp.com/placeholder"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Send className="h-4 w-4" />
                  Entrar no Grupo
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            </CardContent>
          </Card>
        </RevealOnScroll>

        {/* Download Center */}
        <RevealOnScroll delay={300}>
          <div>
            <h2 className="font-display text-xl sm:text-2xl c-text mb-6 tracking-wider">
              Central de Downloads
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: 'Plano de Governo', icon: BookOpen },
                { title: 'Material de Campanha', icon: Globe },
                { title: 'Cartilha de Direitos', icon: Shield },
                { title: 'Apresentação Institucional', icon: Heart },
              ].map((item) => (
                <Card
                  key={item.title}
                  className="c-bg-s border-[#ff8608]/20 hover:border-[#ff8608]/50 transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
                >
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="bg-[#ff8608]/10 text-[#ff8608] rounded-lg p-3 group-hover:bg-[#ff8608]/20 transition-colors">
                      <item.icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="c-text font-semibold text-sm">{item.title}</h4>
                      <p className="c-text-40 text-xs mt-1">PDF • Em breve</p>
                    </div>
                    <Download className="h-5 w-5 text-[#ff8608]/50 group-hover:text-[#ff8608] transition-colors" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}

/* ============================================================ */
/*  Footer                                                       */
/* ============================================================ */
function Footer({
  onNavigate,
}: {
  onNavigate: (page: PageType, target?: string) => void;
}) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  const handleNewsletterSubmit = async () => {
    if (!newsletterEmail) return;
    setNewsletterLoading(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || 'Inscrição realizada!');
        setNewsletterEmail('');
        setNewsletterSuccess(true);
        setTimeout(() => setNewsletterSuccess(false), 3000);
      } else {
        toast.error(data.error || 'Erro ao inscrever');
      }
    } catch {
      toast.error('Erro de conexão. Tente novamente.');
    } finally {
      setNewsletterLoading(false);
    }
  };

  const ctx = useContext(SiteDataContext);

  const defaultSocialLinks = [
    { label: 'Instagram', href: 'https://instagram.com/adrianofiuzza', icon: Instagram },
    { label: 'TikTok', href: '#', icon: Music },
    { label: 'Twitter/X', href: '#', icon: Globe },
    { label: 'YouTube', href: '#', icon: Globe },
    { label: 'WhatsApp', href: 'https://wa.me/5561999999999', icon: MessageCircle },
  ];
  const socialLinks = ctx?.socialLinksList?.length ? ctx.socialLinksList : defaultSocialLinks;

  const footerNavLinks = [
    { label: 'Início', page: 'home' as PageType, target: 'inicio' },
    { label: 'Propostas', page: 'home' as PageType, target: 'propostas' },
    { label: 'Projetos', page: 'projetos' as PageType },
    { label: 'Eixos de Luta', page: 'eixos' as PageType },
    { label: 'Participe', page: 'participe' as PageType },
  ];

  return (
    <footer className="c-bg-t border-t c-border-s mt-auto">
      {/* Pre-footer CTA */}
      <div className="bg-gradient-to-r from-[#ff8608] to-[#e07707] relative overflow-hidden">
        {/* Decorative wave pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-4 -left-4 w-32 h-32 bg-background rounded-full blur-2xl" />
          <div className="absolute -bottom-4 -right-4 w-40 h-40 bg-background rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
          <div className="text-center sm:text-left">
            <h3 className="font-display text-2xl sm:text-3xl text-[#1c0101] tracking-wider">
              FAÇA PARTE DESSA LUTA
            </h3>
            <p className="text-[#1c0101]/70 text-sm sm:text-base mt-2">
              Cada voz importa. Junte-se à nossa rede de apoio e construa um Brasil mais justo.
            </p>
          </div>
          <Button
            asChild
            className="bg-[#1c0101] hover:bg-[#300606] text-white font-bold px-8 py-6 text-base rounded-lg gap-2 shrink-0 transition-all hover:scale-105 hover:shadow-lg"
          >
            <a
              href="https://euapoio.vc/adrianofiuza"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Heart className="h-5 w-5" />
              Apoie a Campanha
            </a>
          </Button>
        </div>
      </div>

      {/* Main footer content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 items-start">
          {/* Logo & subtitle */}
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center gap-2">
              <span className="font-display c-text text-xl tracking-wider">
                ADRIANO FIÚZA
              </span>
              <Badge className="bg-[#ff8608] text-white text-xs font-bold border-0">
                5001
              </Badge>
            </div>
            <p className="c-text-50 text-sm leading-relaxed max-w-sm">
              Candidato a Deputado Federal pelo PSOL-DF. De Paranoá para o Brasil —
              um projeto de nação que nasce da periferia. Compromisso com as comunidades
              tradicionais, a juventude negra, a população LGBTI+ e todos que resistem.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <div className="flex items-center gap-2 c-text-40 text-sm hover:c-text-60 transition-colors">
                <MapPin className="h-4 w-4 shrink-0 text-[#ff8608]/60" />
                <span>Paranoá, Distrito Federal - Brasil</span>
              </div>
              <div className="flex items-center gap-2 c-text-40 text-sm hover:c-text-60 transition-colors">
                <Phone className="h-4 w-4 shrink-0 text-[#ff8608]/60" />
                <span>(61) 9999-9999</span>
              </div>
              <div className="flex items-center gap-2 c-text-40 text-sm hover:c-text-60 transition-colors">
                <Mail className="h-4 w-4 shrink-0 text-[#ff8608]/60" />
                <span>contato@adrianofiufza.com.br</span>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div className="space-y-4">
            <h4 className="font-display c-text text-sm tracking-wider">
              Navegação
            </h4>
            <div className="flex flex-col gap-2">
              {footerNavLinks.map((item) => (
                <button
                  key={item.label}
                  onClick={() => onNavigate(item.page, item.target)}
                  className="text-left c-text-40 hover:text-[#ff8608] text-sm transition-colors inline-flex items-center gap-1 group"
                >
                  <ChevronRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Social links */}
          <div className="space-y-4">
            <h4 className="font-display c-text text-sm tracking-wider">
              Redes Sociais
            </h4>
            <div className="flex flex-wrap gap-3">
              {socialLinks.map((link) => (
                <Button
                  key={link.label}
                  asChild
                  variant="ghost"
                  size="sm"
                  className="c-text-60 hover:text-[#ff8608] hover:c-bg-s gap-2 transition-all hover:scale-105"
                >
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                  >
                    <link.icon className="h-4 w-4" />
                    <span className="hidden sm:inline text-xs">{link.label}</span>
                  </a>
                </Button>
              ))}
            </div>
            <div className="pt-4 space-y-2">
              <h4 className="font-display c-text text-sm tracking-wider">
                Documentos
              </h4>
              {['Plano de Governo', 'Cartilha de Direitos', 'Material de Campanha'].map((doc) => (
                <a
                  key={doc}
                  href="#"
                  className="flex items-center gap-2 c-text-40 hover:text-[#ff8608] text-xs transition-colors group"
                >
                  <FileText className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                  <span>{doc}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h4 className="font-display c-text text-sm tracking-wider">
              Newsletter
            </h4>
            <p className="c-text-40 text-xs leading-relaxed">
              Receba atualizações da campanha diretamente no seu e-mail.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="seu@email.com"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleNewsletterSubmit()}
                className="newsletter-input flex-1 px-3 py-2 rounded-lg text-sm"
              />
              <Button
                size="sm"
                onClick={handleNewsletterSubmit}
                disabled={newsletterLoading || newsletterSuccess}
                className="bg-[#ff8608] hover:bg-[#e07707] text-white font-bold px-3 shrink-0 disabled:opacity-50"
              >
                {newsletterSuccess ? (
                  <Check className="h-4 w-4" />
                ) : newsletterLoading ? (
                  <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className="flex items-center gap-2 c-text-30 text-[10px]">
              <Shield className="h-3 w-3" />
              <span>Seus dados estão seguros</span>
            </div>
          </div>
        </div>

        {/* Copyright bar */}
        <div className="mt-12 pt-6 border-t c-border-s flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="c-text-30 text-xs">
            © 2026 Adriano Fiúza — Todos os direitos reservados. Campanha eleitoral 2026.
          </p>
          <p className="c-text-20 text-xs">
            CNPJ: 00.000.000/0001-00 | Diretório Nacional do PSOL
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ============================================================ */
/*  News Ticker Section                                          */
/* ============================================================ */
function NewsTickerSection() {
  const ctx = useContext(SiteDataContext);
  const activeNews = ctx?.news || NEWS_DATA;
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 c-bg-t relative overflow-hidden noise-overlay">
      <div className="max-w-7xl mx-auto relative z-10">
        <RevealOnScroll>
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-[#ff8608]/10 text-[#ff8608] rounded-lg p-2">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl c-text tracking-wider heading-accent">
                Últimas Notícias
              </h2>
              <p className="c-text-40 text-xs mt-0.5">Fique por dentro da campanha</p>
            </div>
          </div>
        </RevealOnScroll>

        {/* Ticker */}
        <RevealOnScroll delay={100}>
          <div className="relative overflow-hidden rounded-xl c-bg-s-50 border border-[#ff8608]/10 py-4">
            <div className="flex news-ticker">
              {[...activeNews, ...activeNews].map((news, i) => (
                <div key={i} className="flex items-center gap-3 px-6 shrink-0">
                  <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-[10px] font-bold border border-[#ff8608]/20 px-2 py-0 whitespace-nowrap">
                    {news.date}
                  </Badge>
                  <span className="c-text-70 text-sm whitespace-nowrap">
                    {news.text}
                  </span>
                  <ArrowRight className="h-3 w-3 text-[#ff8608]/40 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        {/* News cards grid */}
        <RevealOnScroll delay={200}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {activeNews.slice(0, 3).map((news, i) => {
              const shareText = encodeURIComponent(`${news.text} — Adriano Fiúza 5001 | PSOL-DF`);
              return (
                <Card
                  key={i}
                  className="glass-card-deep card-hover-tilt card-shine group"
                >
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-[#628706]/20 text-[#628706] text-[10px] font-bold border-0 px-2 py-0.5">
                          {news.date}
                        </Badge>
                        <span className="c-text-30 text-[10px]">• Notícia</span>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            const origin = window.location.origin;
                            const shareUrl = encodeURIComponent(origin + '/#noticias');
                            window.open(`https://wa.me/?text=${shareText}%20${shareUrl}`, '_blank', 'noopener');
                          }}
                          className="p-1.5 rounded-lg bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 transition-colors"
                          aria-label="Compartilhar no WhatsApp"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(`${news.text} — Adriano Fiúza 5001 | PSOL-DF`);
                            toast.success('Link copiado!');
                          }}
                          className="p-1.5 rounded-lg bg-[#ff8608]/10 text-[#ff8608] hover:bg-[#ff8608]/20 transition-colors"
                          aria-label="Copiar texto"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="c-text-80 text-sm leading-relaxed group-hover:c-text transition-colors">
                      {news.text}
                    </p>
                    <div className="flex items-center gap-1 text-[#ff8608] text-xs font-semibold">
                      Compartilhar <Share2 className="h-3 w-3 ml-1" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Timeline Section                                              */
/* ============================================================ */
function TimelineSection() {
  const ctx = useContext(SiteDataContext);
  const activeTimeline = ctx?.timeline || TIMELINE_DATA;
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 c-bg relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#ff8608]/20 to-transparent" />
      {/* Decorative bg orbs */}
      <div className="absolute top-1/4 right-0 w-72 h-72 bg-[#ff8608]/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-60 h-60 bg-[#628706]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <RevealOnScroll>
          <div className="text-center mb-16">
            <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 mb-4 px-3">
              TRAJETÓRIA
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Nossa História
            </h2>
            <p className="c-text-60 max-w-2xl mx-auto text-base sm:text-lg">
              Uma caminhada de resistência, cultura e transformação — da periferia para o Brasil.
            </p>
            <div className="w-24 h-1 bg-[#ff8608] mx-auto rounded-full mt-4" />
          </div>
        </RevealOnScroll>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-4 md:left-1/2 md:-translate-x-px top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#ff8608]/60 via-[#ff8608]/30 to-transparent" />

          <div className="space-y-12">
            {activeTimeline.map((item, i) => (
              <RevealOnScroll key={item.year} delay={i * 100}>
                <div className={`relative flex items-start gap-6 md:gap-0 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                  {/* Content */}
                  <div className={`flex-1 pl-12 md:pl-0 ${i % 2 === 0 ? 'md:pr-12 md:text-right' : 'md:pl-12'}`}>
                    <Card className="glass-card card-shine hover:border-[#ff8608]/40 transition-all duration-500 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#ff8608]/5">
                      <CardContent className="p-5 sm:p-6">
                        <div className="flex items-center gap-3 mb-3">
                          <CalendarDays className="h-4 w-4 text-[#ff8608]/70" />
                          <span className="font-display text-[#ff8608] text-sm tracking-wider">
                            {item.year}
                          </span>
                        </div>
                        <h3 className="font-display text-lg sm:text-xl c-text tracking-wider mb-2">
                          {item.title}
                        </h3>
                        <p className="c-text-60 text-sm leading-relaxed">
                          {item.description}
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Dot on the line */}
                  <div className="absolute left-4 md:left-1/2 md:-translate-x-1/2 top-6 w-3 h-3 rounded-full bg-[#ff8608] ring-4 ring-[#ff8608]/20 z-10 timeline-dot" />

                  {/* Spacer for the other side */}
                  <div className="hidden md:block flex-1" />
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Testimonials Section                                          */
/* ============================================================ */
function TestimonialsSection() {
  const ctx = useContext(SiteDataContext);
  const activeVoices = ctx?.voices || TESTIMONIALS_DATA;
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden" style={{ backgroundColor: 'var(--c-bg-s)' }}>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#ff8608]/20 to-transparent" />
      <div className="absolute bottom-20 right-10 w-64 h-64 bg-[#ff8608]/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <RevealOnScroll>
          <div className="text-center mb-16">
            <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 mb-4 px-3">
              COMUNIDADE
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Vozes que Apoiam
            </h2>
            <p className="c-text-60 max-w-2xl mx-auto text-base sm:text-lg">
              O que dizem as pessoas que conhecem o trabalho de Adriano Fiúza na comunidade.
            </p>
            <div className="w-24 h-1 bg-[#ff8608] mx-auto rounded-full mt-4" />
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {activeVoices.map((item, i) => (
            <RevealOnScroll key={item.name} delay={i * 150}>
              <Card className="glass-card-deep card-shine card-hover-tilt hover:border-[#ff8608]/40 transition-all duration-500 hover:shadow-lg hover:shadow-[#ff8608]/10 h-full group">
                <CardContent className="p-6 sm:p-8 flex flex-col h-full">
                  {/* Quote icon */}
                  <Quote className="h-8 w-8 text-[#ff8608]/20 mb-4 group-hover:text-[#ff8608]/40 transition-colors" />

                  {/* Quote text */}
                  <p className="c-text-80 text-base sm:text-lg leading-relaxed italic flex-1">
                    &ldquo;{item.quote}&rdquo;
                  </p>

                  {/* Author */}
                  <div className="mt-6 pt-4 border-t c-border-10 flex items-center gap-4">
                    {/* Avatar circle */}
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#ff8608] to-[#628706] flex items-center justify-center c-text font-bold text-lg shrink-0">
                      {item.name.charAt(0)}
                    </div>
                    <div>
                      <p className="c-text font-semibold text-sm">{item.name}</p>
                      <p className="c-text-50 text-xs mt-0.5">{item.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Supporter Wall Section                                        */
/* ============================================================ */
function SupporterWallSection() {
  const [donors, setDonors] = useState<{ name: string; totalAmount: number; donationCount: number }[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [totalDonations, setTotalDonations] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/donors?limit=100')
      .then((r) => r.json())
      .then((data) => {
        if (data.donors && data.donors.length > 0) {
          setDonors(data.donors);
          setTotalAmount(data.totalAmount || 0);
          setTotalDonations(data.totalDonations || 0);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cardVariants = [
    'bg-[#ff8608]/8 border-[#ff8608]/15 hover:border-[#ff8608]/40',
    'bg-[#628706]/8 border-[#628706]/15 hover:border-[#628706]/40',
    'c-bg-s-80 c-border hover:border-[#ff8608]/30',
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 c-bg relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#ff8608]/20 to-transparent" />
      <div className="absolute top-1/3 right-0 w-72 h-72 bg-[#ff8608]/4 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/3 left-0 w-60 h-60 bg-[#628706]/4 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <RevealOnScroll>
          <div className="text-center mb-12">
            <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 mb-4 px-3">
              COMUNIDADE
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Mural de Apoiadores
            </h2>
            <p className="c-text-60 max-w-2xl mx-auto text-base sm:text-lg">
              Pessoas reais que acreditam nessa luta e construíram essa rede de apoio.
            </p>
            <div className="w-24 h-1 bg-[#ff8608] mx-auto rounded-full mt-4" />
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Badge className="bg-[#628706] text-white text-sm font-bold border-0 px-4 py-1">
                <Users className="h-3.5 w-3.5 inline mr-1.5" />
                {donors.length} Doadores
              </Badge>
              {totalAmount > 0 && (
                <Badge className="bg-[#ff8608] text-white text-sm font-bold border-0 px-4 py-1">
                  R$ {totalAmount.toLocaleString('pt-BR')}
                </Badge>
              )}
              {totalDonations > 0 && (
                <Badge className="c-bg-s-50 c-text-70 text-xs font-semibold border c-border px-3 py-1">
                  {totalDonations} doações
                </Badge>
              )}
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={100}>
          {loading ? (
            <div className="flex flex-col items-center gap-3 py-12">
              <div className="w-8 h-8 border-2 border-[#ff8608]/30 border-t-[#ff8608] rounded-full animate-spin" />
              <p className="c-text-40 text-sm">Carregando doadores...</p>
            </div>
          ) : donors.length > 0 ? (
            <>
              <div className="columns-2 sm:columns-3 lg:columns-4 gap-3 [column-fill:_balance]">
                {donors.map((d, i) => {
                  const variant = cardVariants[i % cardVariants.length];
                  const isLarge = i % 7 === 0;
                  return (
                    <div
                      key={i}
                      className={`break-inside-avoid mb-3 rounded-xl border p-4 ${variant} transition-all duration-300 hover:scale-[1.03] hover:shadow-lg hover:shadow-[#ff8608]/5 ${isLarge ? '!p-6' : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`rounded-full bg-gradient-to-br from-[#ff8608] to-[#628706] flex items-center justify-center c-text font-bold shrink-0 ${isLarge ? 'w-10 h-10 text-sm' : 'w-8 h-8 text-xs'}`}>
                          {d.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className={`font-semibold c-text-90 truncate ${isLarge ? 'text-sm' : 'text-xs'}`}>{d.name}</p>
                          <p className="c-text-40 text-[10px] truncate mt-0.5">
                            R$ {d.totalAmount.toLocaleString('pt-BR')}
                            {d.donationCount > 1 && ` • ${d.donationCount}x`}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-8 text-center">
                <p className="c-text-40 text-xs">
                  Dados públicos extraídos de{' '}
                  <a
                    href="https://euapoio.vc/transparencia?candidato=adrianofiuza"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#ff8608] hover:underline"
                  >
                    euapoio.vc/transparência
                  </a>
                </p>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="c-text-40 text-sm">Nenhum doador encontrado ainda.</p>
              <a
                href="https://euapoio.vc/adrianofiuza"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full bg-[#ff8608] text-white text-sm font-semibold hover:bg-[#e07707] transition-colors"
              >
                <Heart className="h-4 w-4" />
                Seja o primeiro a doar
              </a>
            </div>
          )}
        </RevealOnScroll>
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Partners / Endorsements Section                                */
/* ============================================================ */
function PartnersSection() {
  const ctx = useContext(SiteDataContext);
  const activePartners = ctx?.partners || PARTNERS_DATA;
  return (
    <section id="parceiros" className="py-16 px-4 sm:px-6 lg:px-8 c-bg relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#ff8608]/20 to-transparent" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#628706]/20 to-transparent" />

      <div className="max-w-7xl mx-auto relative z-10">
        <RevealOnScroll>
          <div className="text-center mb-12">
            <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 mb-4 px-3">
              APOIOS
            </Badge>
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl c-text mb-3">
              Quem Apoia essa Luta
            </h2>
            <p className="c-text-50 max-w-xl mx-auto text-sm sm:text-base">
              Organizações, coletivos e movimentos que constroem com a gente um Brasil mais justo.
            </p>
          </div>
        </RevealOnScroll>

        {/* Partners infinite scroll */}
        <RevealOnScroll delay={100}>
          <div className="relative overflow-hidden py-6">
            <div className="flex partners-scroll gap-4">
              {[...activePartners, ...activePartners, ...activePartners].map((partner, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 px-6 py-3.5 rounded-xl border c-border c-bg-s hover:bg-c-bg transition-all duration-300 hover:border-c-text-10 shrink-0 group"
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold"
                    style={{ backgroundColor: `${partner.color}20`, color: partner.color }}
                  >
                    {partner.short.slice(0, 2)}
                  </div>
                  <span className="c-text-60 text-sm font-medium whitespace-nowrap group-hover:c-text-80 transition-colors">
                    {partner.name}
                  </span>
                </div>
              ))}
            </div>
            {/* Edge fades */}
            <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#1c0101] to-transparent pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#1c0101] to-transparent pointer-events-none" />
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Gallery Section with Lightbox                                 */
/* ============================================================ */
function GallerySection() {
  const ctx = useContext(SiteDataContext);
  const activeGallery = ctx?.gallery || GALLERY_DATA;
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIndex !== null) {
      const handleKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setLightboxIndex(null);
        if (e.key === 'ArrowLeft') setLightboxIndex((prev) => prev !== null ? (prev - 1 + activeGallery.length) % activeGallery.length : null);
        if (e.key === 'ArrowRight') setLightboxIndex((prev) => prev !== null ? (prev + 1) % activeGallery.length : null);
      };
      window.addEventListener('keydown', handleKey);
      document.body.style.overflow = 'hidden';
      return () => {
        window.removeEventListener('keydown', handleKey);
        document.body.style.overflow = '';
      };
    }
  }, [lightboxIndex]);

  return (
    <>
      <section id="galeria" className="py-20 px-4 sm:px-6 lg:px-8 c-bg-t relative overflow-hidden">
        <div className="section-pattern-overlay" />
        <div className="max-w-7xl mx-auto relative z-10">
          <RevealOnScroll>
            <div className="text-center mb-16">
              <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 mb-4 px-3">
                REGISTROS
              </Badge>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
                Galeria de <span className="animated-gradient-text">Momentos</span>
              </h2>
              <p className="c-text-60 max-w-2xl mx-auto text-base sm:text-lg">
                Imagens que contam a história da nossa luta, cultura e resistência.
              </p>
              <div className="w-24 h-1 bg-[#ff8608] mx-auto rounded-full mt-4" />
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {activeGallery.map((item, i) => (
              <RevealOnScroll key={i} delay={i * 120}>
                <div
                  className={`gallery-item animated-glow-border group ${i === 0 ? 'sm:col-span-2 lg:col-span-2 lg:row-span-2 gallery-item-featured' : ''}`}
                  onClick={() => setLightboxIndex(i)}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading={i === 0 ? 'eager' : 'lazy'}
                  />
                  <div className="gallery-item-overlay">
                    <p className="c-text font-semibold text-sm sm:text-base">{item.caption}</p>
                    <div className="flex items-center gap-1 text-[#ff8608] text-xs mt-1">
                      <Eye className="h-3 w-3" />
                      <span>Clique para ampliar</span>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
        <div className="lightbox-overlay" onClick={() => setLightboxIndex(null)}>
          <button className="lightbox-close" aria-label="Fechar">
            <X className="h-5 w-5" />
          </button>

          <button
            className="lightbox-nav-btn"
            style={{ left: 16 }}
            onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex - 1 + activeGallery.length) % activeGallery.length); }}
            aria-label="Anterior"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <img
            src={activeGallery[lightboxIndex].src}
            alt={activeGallery[lightboxIndex].alt}
            className="lightbox-image"
            onClick={(e) => e.stopPropagation()}
          />

          <button
            className="lightbox-nav-btn"
            style={{ right: 16 }}
            onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex + 1) % activeGallery.length); }}
            aria-label="Próximo"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <div className="lightbox-counter">
            {lightboxIndex + 1} / {activeGallery.length}
          </div>

          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="c-text-80 text-sm font-semibold">{activeGallery[lightboxIndex].caption}</p>
          </div>
        </div>
      )}
    </>
  );
}

/* ============================================================ */
/*  FAQ Section                                                   */
/* ============================================================ */
function HighlightText({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-orange-500/30 text-orange-300 rounded-sm px-0.5">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function FAQSection() {
  const ctx = useContext(SiteDataContext);
  const activeFAQ = ctx?.faqs || FAQ_DATA;
  const [search, setSearch] = useState('');
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  const filtered = useMemo(() => {
    if (!search.trim()) return activeFAQ;
    const q = search.toLowerCase();
    return activeFAQ.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
    );
  }, [search, activeFAQ]);

  const allExpanded = filtered.length > 0 && filtered.every((item) => expandedItems.has(activeFAQ.indexOf(item)));

  const toggleAll = () => {
    if (allExpanded) {
      setExpandedItems(new Set());
    } else {
      setExpandedItems(new Set(filtered.map((item) => activeFAQ.indexOf(item))));
    }
  };

  const toggleItem = (index: number) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  return (
    <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 c-bg relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#ff8608]/20 to-transparent" />
      <div className="absolute top-1/3 left-0 w-80 h-80 bg-[#628706]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <RevealOnScroll>
          <div className="text-center mb-10">
            <div className="flex items-center justify-center gap-3 mb-4">
              <HelpCircle className="h-6 w-6 text-[#ff8608]" />
              <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 px-3">
                PERGUNTAS FREQUENTES
              </Badge>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Tire Suas Dúvidas
            </h2>
            <p className="c-text-60 max-w-2xl mx-auto text-base sm:text-lg">
              Respostas para as perguntas mais comuns sobre a campanha e nossas propostas.
            </p>
            <div className="w-24 h-1 bg-[#ff8608] mx-auto rounded-full mt-4" />
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 c-text-40" />
              <Input
                placeholder="Buscar nas perguntas..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 c-bg-s c-border-s c-text placeholder:c-text-30 focus:border-[#ff8608]/50 focus-visible:ring-[#ff8608]/20 h-10"
              />
            </div>
            <Button
              variant="outline"
              onClick={toggleAll}
              className="border-[#ff8608]/30 text-[#ff8608] hover:bg-[#ff8608]/10 hover:border-[#ff8608] text-xs font-bold gap-2 shrink-0 h-10"
            >
              {allExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              {allExpanded ? 'Recolher Todas' : 'Expandir Todas'}
            </Button>
          </div>
        </RevealOnScroll>

        {filtered.length === 0 ? (
          <RevealOnScroll>
            <div className="text-center py-16">
              <HelpCircle className="h-12 w-12 c-text-20 mx-auto mb-4" />
              <p className="c-text-50 text-lg font-medium">Nenhuma pergunta encontrada</p>
              <p className="c-text-30 text-sm mt-2">Tente buscar com outras palavras-chave</p>
            </div>
          </RevealOnScroll>
        ) : (
          <div className="space-y-3">
            {filtered.map((item, i) => {
              const originalIndex = activeFAQ.indexOf(item);
              const isOpen = expandedItems.has(originalIndex);
              return (
                <div
                  key={originalIndex}
                  className="transition-all duration-300 ease-in-out overflow-hidden"
                >
                  <Accordion
                    type="single"
                    collapsible
                    value={isOpen ? `faq-${originalIndex}` : undefined}
                    onValueChange={() => toggleItem(originalIndex)}
                  >
                    <AccordionItem value={`faq-${originalIndex}`} className="faq-item border-0 rounded-lg overflow-hidden">
                      <AccordionTrigger className="c-bg-s hover:c-bg-s-80 hover:no-underline c-text px-5 sm:px-6 py-4 sm:py-5 rounded-lg transition-colors data-[state=open]:c-bg-s data-[state=open]:rounded-b-none [&[data-state=open]>svg]:text-[#ff8608]">
                        <span className="flex items-center gap-3 text-left">
                          <span className="bg-[#ff8608]/10 text-[#ff8608] rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold shrink-0">
                            {String(originalIndex + 1).padStart(2, '0')}
                          </span>
                          <span className="text-sm sm:text-base font-medium">
                            <HighlightText text={item.question} query={search} />
                          </span>
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="c-bg px-5 sm:px-6 pb-5 pt-3 rounded-b-lg border-t border-[#ff8608]/10">
                        <p className="c-text-70 text-sm sm:text-base leading-relaxed pl-10">
                          <HighlightText text={item.answer} query={search} />
                        </p>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Events Schedule Section                                       */
/* ============================================================ */
function getDayOfWeek(dateStr: string): string {
  const months: Record<string, number> = {
    Jan: 0, Fev: 1, Mar: 2, Abr: 3, Mai: 4, Jun: 5,
    Jul: 6, Ago: 7, Set: 8, Out: 9, Nov: 10, Dez: 11,
  };
  const parts = dateStr.split(' ');
  const day = parseInt(parts[0], 10);
  const month = months[parts[1]];
  const year = parseInt(parts[2], 10);
  const d = new Date(year, month, day);
  const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  return days[d.getDay()];
}

function EventsSection() {
  const ctx = useContext(SiteDataContext);
  const activeEvents = ctx?.events || EVENTS_DATA;
  const [rsvpOpen, setRsvpOpen] = useState<Record<number, boolean>>({});
  const [rsvpName, setRsvpName] = useState<Record<number, string>>({});
  const [rsvpPhone, setRsvpPhone] = useState<Record<number, string>>({});

  const eventBorderColors: Record<string, string> = {
    campaign: 'border-l-[#ff8608]',
    community: 'border-l-green-500',
    diversity: 'border-l-purple-500',
    culture: 'border-l-blue-500',
  };

  const eventColors: Record<string, string> = {
    campaign: 'bg-[#ff8608]/15 text-[#ff8608] border-[#ff8608]/30',
    community: 'bg-[#628706]/15 text-[#628706] border-[#628706]/30',
    diversity: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    culture: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  };

  const eventLabels: Record<string, string> = {
    campaign: 'Campanha',
    community: 'Comunidade',
    diversity: 'Diversidade',
    culture: 'Cultura',
  };

  const handleRsvp = (index: number) => {
    const name = rsvpName[index] || '';
    const phone = rsvpPhone[index] || '';
    if (!name.trim() || !phone.trim()) {
      toast.error('Preencha nome e telefone para confirmar.');
      return;
    }
    toast.success('RSVP registrado com sucesso!');
    setRsvpOpen((prev) => ({ ...prev, [index]: false }));
    setRsvpName((prev) => ({ ...prev, [index]: '' }));
    setRsvpPhone((prev) => ({ ...prev, [index]: '' }));
  };

  return (
    <section id="eventos" className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden" style={{ backgroundColor: 'var(--c-bg-t)' }}>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#ff8608]/20 to-transparent" />

      <div className="max-w-5xl mx-auto relative z-10">
        <RevealOnScroll>
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Calendar className="h-6 w-6 text-[#ff8608]" />
              <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 px-3">
                AGENDA
              </Badge>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Próximos Eventos
            </h2>
            <p className="c-text-60 max-w-2xl mx-auto text-base sm:text-lg">
              Participe dos eventos da campanha e fortaleça nossa rede de apoio.
            </p>
            <div className="w-24 h-1 bg-[#ff8608] mx-auto rounded-full mt-4" />
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {activeEvents.map((event, i) => (
            <RevealOnScroll key={i} delay={i * 120}>
              <Card className={`glass-card-deep card-shine card-hover-tilt hover:border-[#ff8608]/40 transition-all duration-500 h-full group border-l-4 ${eventBorderColors[event.type]} ${'important' in event && event.important ? 'relative ring-2 ring-[#ff8608]/40 shadow-[0_0_30px_rgba(255,134,8,0.15)]' : ''}`}>
                {'important' in event && event.important && (
                  <div className="absolute -top-px left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#ff8608] to-transparent" />
                )}
                <CardContent className="p-5 sm:p-6 flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className={`rounded-xl p-3 group-hover:scale-110 transition-transform shrink-0 ${'important' in event && event.important ? 'bg-[#ff8608]/20 text-[#ff8608]' : 'bg-[#ff8608]/10 text-[#ff8608]'}`}>
                        <event.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-base sm:text-lg c-text tracking-wider">
                          {event.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <CalendarClock className="h-3.5 w-3.5 text-[#ff8608]/60" />
                          <span className="c-text-50 text-xs">{getDayOfWeek(event.date)} · {event.date}</span>
                        </div>
                      </div>
                    </div>
                    {'important' in event && event.important ? (
                      <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-auto">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                        </span>
                        <Badge className="bg-red-500/20 text-red-400 border border-red-500/40 text-[10px] font-black tracking-wider">
                          MUITO IMPORTANTE
                        </Badge>
                      </div>
                    ) : (
                      <Badge className={`text-[10px] font-bold border shrink-0 self-start sm:self-auto ${eventColors[event.type]}`}>
                        {eventLabels[event.type]}
                      </Badge>
                    )}
                  </div>

                  <p className={`text-sm leading-relaxed flex-1 ${'important' in event && event.important ? 'text-[#ff8608]/80 font-medium' : 'c-text-60'}`}>{event.description}</p>

                  <div className="flex items-center gap-2 c-text-40 text-xs pt-2 border-t c-border">
                    <MapPinned className="h-3.5 w-3.5 text-[#ff8608]/60" />
                    <span>{event.location}</span>
                  </div>

                  {!rsvpOpen[i] ? (
                    <Button
                      variant="outline"
                      onClick={() => setRsvpOpen((prev) => ({ ...prev, [i]: true }))}
                      className="w-full border-[#ff8608]/30 text-[#ff8608] hover:bg-[#ff8608]/10 hover:border-[#ff8608] text-xs font-bold gap-2 mt-auto"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Quero Participar!
                    </Button>
                  ) : (
                    <div className="flex flex-col gap-2 mt-auto">
                      <Input
                        placeholder="Seu nome"
                        value={rsvpName[i] || ''}
                        onChange={(e) => setRsvpName((prev) => ({ ...prev, [i]: e.target.value }))}
                        className="c-bg-s c-border-s c-text placeholder:c-text-30 focus:border-[#ff8608]/50 h-9 text-sm"
                      />
                      <Input
                        placeholder="Seu telefone"
                        value={rsvpPhone[i] || ''}
                        onChange={(e) => setRsvpPhone((prev) => ({ ...prev, [i]: e.target.value }))}
                        className="c-bg-s c-border-s c-text placeholder:c-text-30 focus:border-[#ff8608]/50 h-9 text-sm"
                      />
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleRsvp(i)}
                          className="flex-1 bg-[#ff8608] hover:bg-[#ff8608]/90 text-white text-xs font-bold h-9"
                        >
                          <Check className="h-3.5 w-3.5 mr-1" />
                          Confirmar
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => setRsvpOpen((prev) => ({ ...prev, [i]: false }))}
                          className="c-text-40 hover:c-text text-xs h-9 px-3"
                        >
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Poll / Survey Section                                        */
/* ============================================================ */
const POLL_STORAGE_KEY = 'fiuza-poll-votes';
const VIDEO_ID = 'TNTnpHvfaM';
const THUMBNAIL_URL = `https://img.youtube.com/vi/${VIDEO_ID}/hqdefault.jpg`;

function AnimatedPercent({ target }: { target: number }) {
  const [display, setDisplay] = useState(0);
  const startedRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (target === 0) {
      startedRef.current = false;
      return;
    }
    if (startedRef.current) return;
    startedRef.current = true;
    const duration = 1200;
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target]);

  return <>{target === 0 ? target : display}%</>;
}

function PollSection() {
  const ctx = useContext(SiteDataContext);
  const activeProposals = ctx?.proposals || propostasData;
  const [votes, setVotes] = useState<Record<string, number>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const stored = localStorage.getItem(POLL_STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        return data.votes || {};
      }
    } catch {}
    return {};
  });
  const [userVote, setUserVote] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const stored = localStorage.getItem(POLL_STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        return data.userVote || null;
      }
    } catch {}
    return null;
  });
  const [animated, setAnimated] = useState(false);
  const [justVoted, setJustVoted] = useState(false);

  // Trigger animation after mount
  useEffect(() => {
    if (Object.keys(votes).length > 0) {
      const timer = setTimeout(() => setAnimated(true), 300);
      return () => clearTimeout(timer);
    }
  }, []);

  const totalVotes = Object.values(votes).reduce((sum, v) => sum + v, 0);

  const handleVote = (title: string) => {
    if (userVote) return;
    const newVotes = { ...votes, [title]: (votes[title] || 0) + 1 };
    setVotes(newVotes);
    setUserVote(title);
    setJustVoted(true);
    localStorage.setItem(POLL_STORAGE_KEY, JSON.stringify({ votes: newVotes, userVote: title }));
    setTimeout(() => setAnimated(true), 50);
    toast.success('Voto Registrado! Obrigado por participar da enquete.', {
      description: 'Sua opinião ajuda a priorizar nossas propostas.',
      duration: 4000,
    });
    setTimeout(() => setJustVoted(false), 3000);
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 c-bg-s relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#ff8608]/20 to-transparent" />
      <div className="absolute bottom-1/4 right-0 w-72 h-72 bg-[#ff8608]/4 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <RevealOnScroll>
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <BarChart3 className="h-6 w-6 text-[#ff8608]" />
              <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 px-3">
                ENQUETE
              </Badge>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Qual Proposta Mais Importante?
            </h2>
            <p className="c-text-60 max-w-2xl mx-auto text-base sm:text-lg">
              Vote no eixo de proposta que mais importa para você e ajude a priorizar nossa pauta.
            </p>
            <div className="w-24 h-1 bg-[#ff8608] mx-auto rounded-full mt-4" />
            {totalVotes > 0 && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <Badge className="bg-[#628706] text-white text-sm font-bold border-0 px-4 py-1">
                  <Zap className="h-3.5 w-3.5 inline mr-1.5" />
                  {totalVotes} {totalVotes === 1 ? 'voto' : 'votos'} no total
                </Badge>
                {justVoted && (
                  <Badge className="bg-[#ff8608]/20 text-[#ff8608] text-sm font-bold border border-[#ff8608]/30 px-4 py-1 animate-pulse">
                    <Check className="h-3.5 w-3.5 inline mr-1.5" />
                    Voto Registrado!
                  </Badge>
                )}
              </div>
            )}
          </div>
        </RevealOnScroll>

        <div className="space-y-3">
          {activeProposals.map((proposta, i) => {
            const count = votes[proposta.title] || 0;
            const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
            const isVoted = userVote === proposta.title;
            return (
              <RevealOnScroll key={proposta.title} delay={i * 80}>
                <Card
                  onClick={() => handleVote(proposta.title)}
                  className={`glass-card-deep transition-all duration-500 cursor-pointer group ${
                    isVoted ? 'border-[#ff8608]/50 shadow-lg shadow-[#ff8608]/10' :
                    userVote ? 'opacity-70 hover:opacity-90' :
                    'hover:border-[#ff8608]/40 hover:shadow-lg hover:shadow-[#ff8608]/5'
                  }`}
                  role="button"
                  aria-label={`${proposta.title}${isVoted ? ' - sua escolha' : ''}${totalVotes > 0 ? ` - ${pct}% dos votos` : ''}`}
                >
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <span className="text-2xl sm:text-3xl shrink-0" role="img" aria-label={proposta.title}>
                        {proposta.icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-display text-sm sm:text-base c-text tracking-wider truncate">
                            {proposta.title}
                          </h3>
                          <div className="flex items-center gap-2 shrink-0 ml-2">
                            {isVoted && <Check className="h-4 w-4 text-[#628706]" />}
                            {animated && totalVotes > 0 && (
                              <span className="text-[#ff8608] text-xs font-bold tabular-nums min-w-[36px] text-right">
                                <AnimatedPercent target={pct} />
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Progress bar with gradient and glow */}
                        <div className="w-full h-2.5 c-bg rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-[1500ms] ease-out relative"
                            style={{
                              width: animated ? `${pct}%` : '0%',
                              background: isVoted
                                ? 'linear-gradient(90deg, #ff8608, #628706)'
                                : 'linear-gradient(90deg, #ff8608/60, #628706/60)',
                              boxShadow: isVoted ? '0 0 12px rgba(255, 134, 8, 0.4)' : 'none',
                            }}
                          >
                            {/* Shimmer effect on progress bar */}
                            {isVoted && pct > 0 && (
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                            )}
                          </div>
                        </div>

                        {totalVotes > 0 && !animated && (
                          <p className="c-text-30 text-[10px] mt-1.5 font-semibold">
                            {count} {count === 1 ? 'voto' : 'votos'}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </RevealOnScroll>
            );
          })}
        </div>

        {userVote && (
          <RevealOnScroll delay={500}>
            <div className="text-center mt-8">
              <p className="c-text-40 text-xs">
                Seu voto foi registrado localmente. Resultados refletem apenas esta enquete.
              </p>
              <div className="flex items-center justify-center gap-2 mt-3">
                <div className="w-2 h-2 rounded-full bg-[#628706]" />
                <span className="text-[#628706] text-xs font-semibold">Voto confirmado</span>
              </div>
            </div>
          </RevealOnScroll>
        )}
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Cursor Glow Effect                                           */
/* ============================================================ */
function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (glowRef.current) {
        glowRef.current.style.left = `${e.clientX}px`;
        glowRef.current.style.top = `${e.clientY}px`;
      }
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  // Only render on desktop
  return (
    <div
      ref={glowRef}
      className="cursor-glow hidden lg:block"
      aria-hidden="true"
    />
  );
}

/* ============================================================ */
/*  Contact Dialog                                                */
/* ============================================================ */
function ContactDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="c-bg border-[#ff8608]/30 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl c-text tracking-wider">
            Entre em Contato
          </DialogTitle>
          <DialogDescription className="c-text-60">
            Fale diretamente com a campanha de Adriano Fiúza.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* WhatsApp */}
          <a
            href="https://wa.me/5561999999999"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 p-4 rounded-xl c-bg-s hover:c-bg-s-80 border border-[#ff8608]/20 hover:border-[#ff8608]/40 transition-all group"
          >
            <div className="bg-[#25D366]/20 text-[#25D366] rounded-xl p-3 group-hover:scale-110 transition-transform">
              <MessageCircle className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <p className="c-text font-semibold text-sm">WhatsApp</p>
              <p className="c-text-50 text-xs">(61) 9999-9999</p>
            </div>
            <ExternalLink className="h-4 w-4 c-text-30 group-hover:text-[#ff8608] transition-colors" />
          </a>

          {/* Phone */}
          <a
            href="tel:+5561999999999"
            className="flex items-center gap-4 p-4 rounded-xl c-bg-s hover:c-bg-s-80 border border-[#ff8608]/20 hover:border-[#ff8608]/40 transition-all group"
          >
            <div className="bg-[#ff8608]/20 text-[#ff8608] rounded-xl p-3 group-hover:scale-110 transition-transform">
              <PhoneCall className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <p className="c-text font-semibold text-sm">Telefone</p>
              <p className="c-text-50 text-xs">(61) 9999-9999</p>
            </div>
            <ExternalLink className="h-4 w-4 c-text-30 group-hover:text-[#ff8608] transition-colors" />
          </a>

          {/* Email */}
          <a
            href="mailto:contato@adrianofiufza.com.br"
            className="flex items-center gap-4 p-4 rounded-xl c-bg-s hover:c-bg-s-80 border border-[#ff8608]/20 hover:border-[#ff8608]/40 transition-all group"
          >
            <div className="bg-[#628706]/20 text-[#628706] rounded-xl p-3 group-hover:scale-110 transition-transform">
              <Mail className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <p className="c-text font-semibold text-sm">E-mail</p>
              <p className="c-text-50 text-xs">contato@adrianofiufza.com.br</p>
            </div>
            <ExternalLink className="h-4 w-4 c-text-30 group-hover:text-[#ff8608] transition-colors" />
          </a>

          {/* Address */}
          <div className="flex items-center gap-4 p-4 rounded-xl c-bg-s border border-[#ff8608]/20">
            <div className="bg-[#ff8608]/20 text-[#ff8608] rounded-xl p-3">
              <MapPin className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <p className="c-text font-semibold text-sm">Localização</p>
              <p className="c-text-50 text-xs">Paranoá, Distrito Federal - Brasil</p>
            </div>
          </div>
        </div>

        <div className="text-center pt-2">
          <Button
            onClick={() => onOpenChange(false)}
            className="bg-[#ff8608] hover:bg-[#e07707] text-white font-bold"
          >
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================ */
/*  Back to Top Button                                            */
/* ============================================================ */
function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-[#ff8608] hover:bg-[#e07707] text-white shadow-lg shadow-[#ff8608]/30 hover:shadow-xl hover:shadow-[#ff8608]/40 transition-all duration-300 hover:scale-110 flex items-center justify-center"
      aria-label="Voltar ao topo"
      style={{ animation: 'slideInUp 0.3s ease-out' }}
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}

/* ============================================================ */
/*  Donation Popup                                               */
/* ============================================================ */
function DonationPopup() {
  const ctx = useContext(SiteDataContext);
  const photo = ctx?.candidatePhoto || HERO_PHOTO_URL;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 max-w-xs"
      style={{ animation: 'slideInUp 0.5s ease-out' }}
    >
      <Card className="c-bg-s border-[#ff8608]/40 shadow-2xl shadow-black/50 overflow-hidden relative">
        <CardContent className="p-5 space-y-4">
          {/* Close button */}
          <button
            onClick={() => setVisible(false)}
            className="absolute top-3 right-3 c-text-40 hover:c-text transition-colors"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Avatar & name */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#ff8608]/50">
                <img
                  src={photo}
                  alt="Adriano Fiúza"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 c-border-s" />
            </div>
            <div>
              <p className="c-text font-semibold text-sm">Adriano Fiúza</p>
              <Badge className="bg-green-600/20 text-green-400 text-[10px] px-2 py-0 border-0">
                Online agora
              </Badge>
            </div>
          </div>

          {/* Message */}
          <p className="c-text-70 text-sm leading-relaxed">
            Apoie nossa campanha! Cada contribuição faz a diferença para levar
            nossa proposta ao Congresso Nacional.
          </p>

          {/* CTA */}
          <Button
            asChild
            className="w-full bg-[#ff8608] hover:bg-[#e07707] text-white font-bold gap-2"
          >
            <a
              href="https://euapoio.vc/adrianofiuza"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Heart className="h-4 w-4" />
              Apoiar a Campanha
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

/* ============================================================ */
/*  Stats Counter Section                                       */
/* ============================================================ */
function CounterStat({ end, suffix = '', label, icon: Icon, index = 0 }: { end: number; suffix?: string; label: string; icon: React.ElementType; index?: number }) {
  const [count, setCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const counted = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !counted.current) {
          counted.current = true;
          const delay = index * 300;
          const startAfter = () => {
            const duration = 2000;
            const startTime = Date.now();
            const animate = () => {
              const elapsed = Date.now() - startTime;
              const progress = Math.min(elapsed / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              setCount(Math.floor(eased * end));
              if (progress < 1) {
                rafRef.current = requestAnimationFrame(animate);
              } else {
                setFinished(true);
              }
            };
            rafRef.current = requestAnimationFrame(animate);
          };
          if (delay > 0) {
            setTimeout(startAfter, delay);
          } else {
            startAfter();
          }
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [end, index]);

  const formattedCount = count.toLocaleString('pt-BR');

  return (
    <div ref={ref} className="flex flex-col items-center gap-3 p-6">
      <div className="bg-[#ff8608]/15 text-[#ff8608] rounded-xl p-4">
        <Icon className="h-8 w-8" />
      </div>
      <div className="text-center">
        <span
          className="font-display text-4xl sm:text-5xl stat-number inline-block"
          style={{
            animation: finished ? 'counterBounce 0.5s ease-out' : 'none',
          }}
        >
          {formattedCount}
          {suffix && (
            <span
              style={{
                animation: finished ? 'suffixPulse 0.5s ease-in-out 0.5s infinite' : 'none',
              }}
            >
              {suffix}
            </span>
          )}
        </span>
      </div>
      <p className="c-text-50 text-sm text-center max-w-[180px]">{label}</p>
    </div>
  );
}

function StatsSection() {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-[#1c0101] via-[#300606] to-[#1c0101]" />
      <div className="absolute inset-0 bg-[#ff8608]/3" />
      <div className="max-w-5xl mx-auto relative z-10">
        <RevealOnScroll>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <CounterStat end={5} label="Projetos Culturais Ativos" icon={Sparkles} index={0} />
            <CounterStat end={15} suffix="+" label="Anos de Ativismo" icon={Star} index={1} />
            <CounterStat end={500} suffix="1" label="Candidato a Deputado" icon={Users} index={2} />
            <CounterStat end={1000} suffix="+" label="Famílias Impactadas" icon={Heart} index={3} />
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Floating WhatsApp Button                                     */
/* ============================================================ */
const WHATSAPP_PRESETS = [
  { label: 'Quero ser voluntário', desc: 'Inscreva-se como voluntário', icon: HandHeart, message: 'Olá! Quero me inscrever como voluntário da campanha Adriano Fiúza 5001.' },
  { label: 'Conhecer as propostas', desc: 'Saiba mais sobre as propostas', icon: BookOpenCheck, message: 'Olá! Gostaria de saber mais sobre as propostas de Adriano Fiúza para Deputado Federal.' },
  { label: 'Agendar reunião', desc: 'Marque um encontro com a equipe', icon: CalendarClock, message: 'Olá! Gostaria de agendar uma reunião com a equipe da campanha Adriano Fiúza 5001.' },
  { label: 'Doação', desc: 'Informações sobre como doar', icon: HeartHandshake, message: 'Olá! Quero informação sobre como doar para a campanha Adriano Fiúza 5001.' },
];

function FloatingWhatsApp() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const openWhatsApp = (message: string) => {
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/5561999999999?text=${encoded}`, '_blank');
    setDropdownOpen(false);
  };

  return (
    <div ref={dropdownRef} className="fixed bottom-6 left-6 z-50 flex items-end gap-3">
      {dropdownOpen && (
        <div className="absolute bottom-20 left-0 w-72 bg-background rounded-2xl shadow-2xl overflow-hidden animate-[scaleFadeIn_0.25s_ease-out] origin-bottom-left border c-border">
          <div className="bg-[#25D366] px-4 py-3">
            <p className="c-text font-bold text-sm">Como podemos ajudar?</p>
            <p className="c-text-80 text-xs">Escolha uma opção abaixo</p>
          </div>
          <div className="p-2">
            {WHATSAPP_PRESETS.map((item, i) => (
              <button
                key={i}
                onClick={() => openWhatsApp(item.message)}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-gray-50 transition-colors text-left group/item"
              >
                <div className="bg-[#25D366]/10 text-[#25D366] rounded-lg p-2.5 shrink-0 group-hover/item:bg-[#25D366]/20 transition-colors">
                  <item.icon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-gray-800 text-sm font-semibold leading-tight">{item.label}</p>
                  <p className="text-gray-400 text-xs mt-0.5 truncate">{item.desc}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-gray-300 ml-auto shrink-0 group-hover/item:text-[#25D366] transition-colors" />
              </button>
            ))}
          </div>
        </div>
      )}
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="group relative flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] shadow-lg shadow-[#25D366]/30 hover:shadow-xl hover:shadow-[#25D366]/40 transition-all duration-300 hover:scale-110"
        aria-label="Abrir opções do WhatsApp"
      >
        <MessageCircle className="h-7 w-7 c-text" />
        {!dropdownOpen && (
          <span className="absolute inset-0 rounded-full bg-[#25D366]/60 animate-ping" style={{ animationDuration: '2.5s' }} />
        )}
      </button>
      <style>{`
        @keyframes scaleFadeIn {
          0% { opacity: 0; transform: scale(0.9) translateY(8px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes gentlePulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(37, 211, 102, 0.4); }
          50% { box-shadow: 0 0 0 12px rgba(37, 211, 102, 0); }
        }
        @keyframes suffixPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes counterBounce {
          0% { transform: scale(1); }
          40% { transform: scale(1.15); }
          70% { transform: scale(0.95); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

/* ============================================================ */
/*  Loading Skeleton                                             */
/* ============================================================ */
function LoadingSkeleton({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <div className={`fixed inset-0 z-[100] c-bg transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      {/* Navbar skeleton */}
      <div className="h-16 md:h-20 border-b c-border-s px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-full">
          <div className="flex items-center gap-3">
            <div className="h-6 w-40 c-bg-s rounded animate-pulse" />
            <div className="h-6 w-12 bg-[#ff8608]/20 rounded animate-pulse" />
          </div>
          <div className="hidden md:flex gap-2">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="h-4 w-16 c-bg-s rounded animate-pulse" />
            ))}
          </div>
          <div className="h-8 w-8 c-bg-s rounded animate-pulse md:hidden" />
        </div>
      </div>

      {/* Hero skeleton */}
      <div className="min-h-[80vh] flex items-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="h-12 w-72 c-bg-s rounded-lg animate-pulse" />
            <div className="h-8 w-48 c-bg-s rounded animate-pulse" />
            <div className="h-6 w-24 bg-[#ff8608]/20 rounded animate-pulse" />
            <div className="h-4 w-full max-w-lg c-bg-s rounded animate-pulse" />
            <div className="h-4 w-3/4 max-w-lg c-bg-s rounded animate-pulse" />
            <div className="flex gap-4">
              <div className="h-14 w-48 bg-[#ff8608]/20 rounded-lg animate-pulse" />
              <div className="h-14 w-36 border border-[#ff8608]/20 rounded-lg animate-pulse" />
            </div>
          </div>
          <div className="flex items-center justify-center">
            <div className="w-64 h-64 md:w-80 md:h-80 rounded-full c-bg-s animate-pulse" />
          </div>
        </div>
      </div>

      {/* Card skeletons */}
      <div className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
            <div key={i} className="rounded-xl border c-border-s p-6 c-bg-s-50">
              <div className="h-10 w-10 rounded-xl bg-[#ff8608]/10 animate-pulse mb-4" />
              <div className="h-4 w-24 c-bg-s rounded animate-pulse mb-2" />
              <div className="h-3 w-full c-bg-s rounded animate-pulse" />
              <div className="h-3 w-3/4 c-bg-s rounded animate-pulse mt-2" />
            </div>
          ))}
        </div>
      </div>

      {/* Campaign branding */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-[#ff8608] animate-bounce" />
        <span className="c-text-40 text-xs font-semibold tracking-widest">ADRIANO FIÚZA 5001</span>
        <div className="w-2 h-2 rounded-full bg-[#628706]" style={{ animation: 'bounce 1s 0.2s infinite' }} />
      </div>
    </div>
  );
}

/* ============================================================ */
/*  Video Player Card — Reusable Local MP4 Player                   */
/* ============================================================ */
function VideoPlayerCard({ src, label, caption, badge }: {
  src: string;
  label: string;
  caption: string;
  badge?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  return (
    <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-black/50 border border-[#ff8608]/20 group">
      <div className="glass-card-deep">
        <div className="relative w-full bg-black" style={{ paddingBottom: '56.25%' }}>
          {badge && (
            <div className="absolute top-3 left-3 z-10">
              <Badge className="bg-[#ff8608]/90 text-white text-[10px] font-bold border-none px-2.5 py-0.5 backdrop-blur-sm">
                {badge}
              </Badge>
            </div>
          )}
          <video
            ref={videoRef}
            className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-300 ${playing ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            src={src}
            controls={playing}
            playsInline
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onEnded={() => setPlaying(false)}
          />

          {/* Thumbnail / Play overlay */}
          {!playing && (
            <button
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.play();
                  setPlaying(true);
                }
              }}
              className="absolute inset-0 flex items-center justify-center cursor-pointer"
              aria-label={`Reproduzir vídeo: ${label}`}
            >
              <video
                className="absolute inset-0 w-full h-full object-cover"
                src={src}
                preload="metadata"
                muted
                playsInline
                onLoadedData={(e) => {
                  const vid = e.currentTarget;
                  vid.currentTime = vid.duration * 0.1;
                }}
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
              <div className="relative flex flex-col items-center gap-3">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#ff8608]/90 hover:bg-[#ff8608] flex items-center justify-center shadow-2xl shadow-[#ff8608]/40 transition-all duration-300 group-hover:scale-110 group-hover:shadow-[#ff8608]/60">
                  <Play className="h-7 w-7 sm:h-9 sm:w-9 c-text ml-1" fill="white" />
                  <span className="absolute inset-0 rounded-full bg-[#ff8608] animate-ping opacity-20" />
                </div>
                <span className="text-white/90 text-xs sm:text-sm font-semibold tracking-wide drop-shadow-lg">
                  {label}
                </span>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Video caption */}
      <div className="px-4 py-3 bg-white/5 border-t border-white/5 flex items-center gap-2">
        <Play className="w-4 h-4 text-[#ff8608] shrink-0" />
        <p className="c-text-70 text-xs sm:text-sm">
          {caption}
        </p>
      </div>
    </div>
  );
}

/* ============================================================ */
/*  Video Section — Campaign Videos                                */
/* ============================================================ */
function VideoSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 c-bg-s relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#ff8608]/20 to-transparent" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#ff8608]/20 to-transparent" />
      <div className="absolute top-1/4 right-0 w-72 h-72 bg-[#ff8608]/4 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-60 h-60 bg-[#628706]/4 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <RevealOnScroll>
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Video className="h-6 w-6 text-[#ff8608]" />
              <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 px-3">
                VÍDEOS
              </Badge>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Assista aos Vídeos da Campanha
            </h2>
            <p className="c-text-60 max-w-2xl mx-auto text-base sm:text-lg">
              Conheça a caminhada política e saiba mais sobre Ronaldo Adriano Fiúza Cardoso — do Norte de Minas Gerais para o Brasil.
            </p>
            <div className="w-24 h-1 bg-[#ff8608] mx-auto rounded-full mt-4" />
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RevealOnScroll delay={100}>
            <VideoPlayerCard
              src="/caminhada-politica.mp4"
              label="Caminhada Política"
              caption="A caminhada política de Ronaldo Adriano Fiúza Cardoso — 5001 | PSOL-DF"
              badge="DESTAQUE"
            />
          </RevealOnScroll>
          <RevealOnScroll delay={250}>
            <VideoPlayerCard
              src="/sobre-candidato.mp4"
              label="Sobre o Candidato"
              caption="Conheça um pouco mais sobre Ronaldo Adriano Fiúza Cardoso — 5001 | PSOL-DF"
              badge="NOVO"
            />
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Social Share Floating Bar                                     */
/* ============================================================ */
function ShareBar() {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const [shareUrl, setShareUrl] = useState('');
  useEffect(() => {
    requestAnimationFrame(() => setShareUrl(window.location.href));
  }, []);

  const campaignText = 'Conheça a campanha de Adriano Fiúza 5001 - PSOL-DF. De Paranoá para o Brasil!';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Link copiado para a área de transferência!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Não foi possível copiar o link.');
    }
  };

  const shareButtons = [
    {
      icon: MessageCircle,
      label: 'Compartilhar no WhatsApp',
      href: `https://api.whatsapp.com/send?text=${encodeURIComponent(campaignText + ' ' + shareUrl)}`,
        color: 'bg-[#25D366]/15 text-[#25D366] hover:bg-[#25D366]/25',
      },
    {
      icon: Twitter,
      label: 'Compartilhar no X/Twitter',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(campaignText)}&url=${encodeURIComponent(shareUrl)}`,
        color: 'bg-[#1DA1F2]/15 text-[#1DA1F2] hover:bg-[#1DA1F2]/25',
      },
    {
      icon: Facebook,
      label: 'Compartilhar no Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
        color: 'bg-[#1877F2]/15 text-[#1877F2] hover:bg-[#1877F2]/25',
      },
  ];

  return (
    <div
      className={`fixed left-4 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col gap-2 transition-all duration-500 ${
        visible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8 pointer-events-none'
      }`}
      role="group"
      aria-label="Compartilhar campanha nas redes sociais"
      style={shareUrl ? undefined : { display: 'none' }}
    >
      {/* Copy link button */}
      <button
        onClick={handleCopy}
        className={`w-11 h-11 rounded-xl border border-white/[0.08] flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-lg ${
          copied ? 'bg-[#628706]/20 text-[#628706]' : 'c-bg-s-80 c-text-70 hover:c-text hover:c-bg-s'
        }`}
        aria-label={copied ? 'Link copiado' : 'Copiar link da campanha'}
      >
        {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
      </button>

      {/* Divider */}
      <div className="w-6 h-px bg-white/10 mx-auto" />

      {/* Social buttons */}
      {shareButtons.map((btn) => (
        <a
          key={btn.label}
          href={btn.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`w-11 h-11 rounded-xl border border-white/[0.08] ${btn.color} flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-lg`}
          aria-label={btn.label}
        >
          <btn.icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}

/* ============================================================ */
/*  Campaign Impact Counter Section                               */
/* ============================================================ */
function ImpactCounter({ end, prefix = '', suffix = '', label, icon: Icon, formatNumber = false }: {
  end: number;
  prefix?: string;
  suffix?: string;
  label: string;
  icon: React.ElementType;
  formatNumber?: boolean;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const counted = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !counted.current) {
          counted.current = true;
          const duration = 2000;
          const startTime = Date.now();
          const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * end));
            if (progress < 1) requestAnimationFrame(animate);
          };
          animate();
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end]);

  const displayValue = formatNumber
    ? count.toLocaleString('pt-BR')
    : `${count}`;

  return (
    <div ref={ref} className="glass-card-deep rounded-2xl p-6 sm:p-8 flex flex-col items-center gap-4 text-center transition-all duration-300 hover:border-[#ff8608]/30 hover:shadow-lg hover:shadow-[#ff8608]/5">
      <div className={`rounded-xl p-3.5 ${
        Icon === DollarSign ? 'bg-[#ff8608]/15 text-[#ff8608]' :
        'bg-[#628706]/15 text-[#628706]'
      }`}>
        <Icon className="h-7 w-7" />
      </div>
      <div>
        <span className="font-display text-3xl sm:text-4xl md:text-5xl stat-number">
          {prefix}{displayValue}{suffix}
        </span>
      </div>
      <p className="c-text-50 text-xs sm:text-sm max-w-[200px] leading-relaxed">{label}</p>
    </div>
  );
}

function ImpactSection() {
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    fetch('/api/donors?limit=1')
      .then((r) => r.json())
      .then((data) => {
        if (data.totalAmount != null) setTotalAmount(data.totalAmount);
      })
      .catch(() => {});
  }, []);

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 c-bg relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#ff8608]/20 to-transparent" />
      <div className="absolute top-1/3 left-0 w-72 h-72 bg-[#ff8608]/4 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-0 w-60 h-60 bg-[#628706]/4 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <RevealOnScroll>
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-4">
              <TrendingUp className="h-6 w-6 text-[#ff8608]" />
              <Badge className="bg-[#ff8608]/15 text-[#ff8608] text-xs font-bold border border-[#ff8608]/20 px-3">
                IMPACTO
              </Badge>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl c-text mb-4">
              Impacto da Campanha
            </h2>
            <p className="c-text-60 max-w-2xl mx-auto text-base sm:text-lg">
              Números que mostram a força de quem acredita na transformação.
            </p>
            <div className="w-24 h-1 bg-[#ff8608] mx-auto rounded-full mt-4" />
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={100}>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
            <ImpactCounter
              end={totalAmount || 1750}
              prefix="R$ "
              label="Arrecadação da Campanha"
              icon={DollarSign}
              formatNumber
            />
            <ImpactCounter
              end={12}
              label="Comunidades Alcançadas"
              icon={Globe}
            />
            <ImpactCounter
              end={7}
              label="Projetos Criados"
              icon={FileText}
            />
            <ImpactCounter
              end={10}
              suffix="+"
              label="Eventos Realizados"
              icon={CalendarCheck}
            />
            <ImpactCounter
              end={20}
              suffix="+"
              label="Voluntários Ativos"
              icon={UserCheck}
            />
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}

/* ============================================================ */
/*  Main Page Component                                          */
/* ============================================================ */
export default function Home() {
  const [currentPage, setCurrentPage] = useState<PageType>('home');
  const [contactOpen, setContactOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [siteData, setSiteData] = useState<SiteData | null>(null);

  // Fetch site data from API
  useEffect(() => {
    fetch('/api/site-data')
      .then(r => r.json())
      .then(data => setSiteData(data))
      .catch(() => {});
  }, []);

  // Derived data with fallbacks to hardcoded constants
  const ctxValue = useMemo(() => ({
    candidatePhoto: siteData?.candidate?.photoUrl || HERO_PHOTO_URL,
    candidateBanner: siteData?.candidate?.bannerUrl || '/campaign-banner.png',
    candidateName: siteData?.candidate?.name || 'Adriano Fiúza',
    proposals: siteData?.proposals?.length ? siteData.proposals.map(p => ({ icon: p.icon, title: p.title, message: p.message, items: p.items })) : propostasData,
    timeline: siteData?.trajectory?.length ? siteData.trajectory.map(t => ({ year: t.year, title: t.title, description: t.description })) : TIMELINE_DATA,
    voices: siteData?.voices?.length ? siteData.voices.map(v => ({ name: v.name, role: v.role, quote: v.quote })) : TESTIMONIALS_DATA,
    news: siteData?.news?.length ? siteData.news.map(n => ({ text: n.title, date: n.date })) : NEWS_DATA,
    faqs: siteData?.faqs?.length ? siteData.faqs.map(f => ({ question: f.question, answer: f.answer })) : FAQ_DATA,
    gallery: siteData?.gallery?.length ? siteData.gallery.map(g => ({ src: g.url, alt: g.caption || g.title, caption: g.caption || g.title, featured: g.featured })) : GALLERY_DATA,
    events: siteData?.events?.length ? (siteData.events.map(e => ({ ...e, icon: Flag })) as typeof EVENTS_DATA) : EVENTS_DATA,
    partners: siteData?.partners?.length ? siteData.partners.map(p => ({ name: p.name, short: p.short, color: p.color })) : PARTNERS_DATA,
    projects: siteData?.projects?.length ? siteData.projects.map(p => ({ icon: p.icon, title: p.title, description: p.description, igLink: p.igLink, credits: p.credits, images: p.images })) : projectsData,
    otherInitiativesList: siteData?.otherInitiatives?.length ? siteData.otherInitiatives : otherInitiatives,
    supporters: siteData?.supporters?.length ? siteData.supporters.map(s => ({ nome: s.name, ra: '', area: '' })) : FALLBACK_SUPPORTERS,
    socialLinksList: siteData?.socialLinks?.length ? siteData.socialLinks.map(l => ({ label: l.label, href: l.url, icon: Instagram })) : [],
    volunteerCount: siteData?.volunteerCount || 0,
    donorCount: siteData?.donorCount || 0,
  }), [siteData]);

  // Loading skeleton timer
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const handleSetPage = useCallback((page: PageType) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigate = useCallback((page: PageType, target?: string) => {
    setCurrentPage(page);
    if (target && page === 'home') {
      setTimeout(() => {
        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleContactOpen = useCallback(() => setContactOpen(true), []);

  // Keyboard navigation: 1-9 for nav sections
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only trigger if not in an input/textarea
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      const navTargets: Record<string, { page: PageType; target: string | null }> = {
        '1': { page: 'home', target: 'inicio' },
        '2': { page: 'home', target: 'sobre' },
        '3': { page: 'home', target: 'propostas' },
        '4': { page: 'eixos', target: null },
        '5': { page: 'home', target: 'cultura' },
        '6': { page: 'home', target: 'galeria' },
        '7': { page: 'projetos', target: null },
        '8': { page: 'participe', target: null },
        '9': { page: 'home', target: '__contact_dialog' },
      };

      const nav = navTargets[e.key];
      if (nav) {
        e.preventDefault();
        if (nav.target === '__contact_dialog') {
          handleContactOpen();
        } else {
          setCurrentPage(nav.page);
          if (nav.target && nav.page === 'home') {
            setTimeout(() => {
              document.getElementById(nav.target || '')?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleContactOpen]);

  return (
    <SiteDataContext.Provider value={ctxValue}>
    <div className="min-h-screen flex flex-col c-bg c-text" suppressHydrationWarning>
      {/* Skip to content link */}
      <a
        href="#inicio"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:bg-[#ff8608] focus:text-white focus:rounded-lg focus:font-bold focus:text-sm focus:shadow-lg"
      >
        Pular para o conteúdo principal
      </a>

      <LoadingSkeleton visible={isLoading} />
      <ScrollProgress />
      <Navbar currentPage={currentPage} setCurrentPage={handleSetPage} onContactOpen={handleContactOpen} />

      <main className="flex-1" id="main-content">
        <PageTransition pageKey={currentPage}>
          {currentPage === 'home' && (
            <>
              <HeroSection setCurrentPage={handleSetPage} />
              <AboutSection />
              <StatsSection />
              <CampaignBannerSection />
              <PropostasSection />
              <div className="shimmer-divider max-w-5xl mx-auto" />
              <CulturaSection />
              <VideoSection />
              <NewsTickerSection />
              <div className="shimmer-divider max-w-5xl mx-auto" />
              <TimelineSection />
              <TestimonialsSection />
              <SupporterWallSection />
              <ImpactSection />
              <PartnersSection />
              <div className="shimmer-divider max-w-5xl mx-auto" />
              <GallerySection />
              <FAQSection />
              <div className="shimmer-divider max-w-5xl mx-auto" />
              <EventsSection />
              <PollSection />
            </>
          )}
          {currentPage === 'projetos' && (
            <ProjectsPage setCurrentPage={handleSetPage} />
          )}
          {currentPage === 'eixos' && (
            <EixosPage setCurrentPage={handleSetPage} />
          )}
          {currentPage === 'participe' && (
            <ParticipePage setCurrentPage={handleSetPage} />
          )}
        </PageTransition>
      </main>

      <Footer onNavigate={handleNavigate} />
      <ContactDialog open={contactOpen} onOpenChange={setContactOpen} />
      <DonationPopup />
      <FloatingWhatsApp />
      <BackToTop />
      <MusicPlayer />
      <CursorGlow />
      {currentPage === 'home' && <ShareBar />}
    </div>
    </SiteDataContext.Provider>
  );
}
