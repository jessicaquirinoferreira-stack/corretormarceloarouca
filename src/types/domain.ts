import { z } from 'zod';

export const ASSET_IMAGES = {
  hero: '/src/assets/images/hero_marcelo_architecture_1796068265062.jpg',
  portrait: 'https://i.postimg.cc/GtPmrZvP/Retrato-do-Corretor-no-Escritorio.png',
  mcmv: '/src/assets/images/property_mcmv_residence_1796068265652.jpg',
  living: '/src/assets/images/property_launch_living_1796068266009.jpg',
  terrace: '/src/assets/images/property_family_terrace_1796068266091.jpg',
  region: '/src/assets/images/region_rio_coastline_1796068267411.jpg',
  assistant: '/src/assets/images/assistant_concierge_portrait_1796074577784.jpg',
} as const;

export const HOME_SECTION_LABELS: Record<string, string> = {
  hero: 'Banner Principal (Hero)',
  search: 'Busca de Imóveis',
  featured: 'Empreendimentos em Destaque',
  launches: 'Lançamentos',
  opportunities: 'Oportunidades MCMV & Consórcio',
  about: 'Sobre Marcelo Arouca',
  highlights: 'Destaques (@corretormarceloarouca)',
  differentials: 'Diferenciais Consultivos',
  regions: 'Regiões de Atuação',
  gallery: 'Galeria Arquitetônica',
  testimonials: 'Depoimentos de Clientes',
  cta_contact: 'Chamada & Formulário de Interesse',
};

export const DEFAULT_SECTION_ORDER = [
  'hero',
  'search',
  'featured',
  'launches',
  'opportunities',
  'about',
  'highlights',
  'differentials',
  'regions',
  'gallery',
  'testimonials',
  'cta_contact',
];

export type PropertyCategory = 'MCMV' | 'Lançamento' | 'Consórcio' | 'Pronto' | 'Alto Padrão';
export type PropertyType = 'Apartamento' | 'Casa' | 'Cobertura' | 'Terreno' | 'Comercial';
export type PropertyStatus = 'Lançamento' | 'Em Obras' | 'Pronto para Morar' | 'Oportunidade' | 'Vendido';

export type LandingTemplate =
  | 'Luxo'
  | 'Moderno'
  | 'Lançamento'
  | 'Familiar'
  | 'Investimento'
  | 'Comercial';

export type LeadInterest =
  | 'Minha Casa Minha Vida'
  | 'Consórcio Imobiliário'
  | 'Lançamento'
  | 'Visita ao Imóvel'
  | 'Consultoria Geral';

export type LeadStatus =
  | 'Novo'
  | 'Em Atendimento'
  | 'Qualificado'
  | 'Agendado'
  | 'Convertido'
  | 'Arquivado';

export interface SiteConfig {
  brokerName: string;
  brokerTitle: string;
  username: string;
  roleTitle: string;
  specialty: string;
  headline: string;
  subheadline: string;
  bio: string;
  whatsapp: string;
  whatsappDisplay: string;
  instagramUrl: string;
  creci: string;
  email: string;
  address: string;
  heroImageUrl: string;
  portraitImageUrl: string;
  regionImageUrl: string;
  accentColor: string;
  sectionOrder: string[];
  hiddenSections: string[];
  updatedAt?: unknown;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brokerName: 'Marcelo Arouca',
  brokerTitle: 'Corretor Imobiliário',
  username: '@corretormarceloarouca',
  roleTitle: 'Coordenador imobiliário na Swell',
  specialty: 'Especialista em Minha Casa Minha Vida e consórcio',
  headline: 'Sua conquista começa com uma conversa.',
  subheadline:
    'Atendimento consultivo e humano para transformar planejamento em patrimônio real — do primeiro apartamento pelo Minha Casa Minha Vida à estratégia inteligente com consórcio imobiliário.',
  bio: 'Como coordenador imobiliário na Swell e especialista em Minha Casa Minha Vida e consórcio, acredito que cada conquista começa com escuta atenta, transparência nos números e acompanhamento próximo em todas as etapas até a entrega das chaves.',
  whatsapp: '5521969138254',
  whatsappDisplay: '+55 21 96913-8254',
  instagramUrl: 'https://www.instagram.com/corretormarceloarouca/',
  creci: '',
  email: '',
  address: '',
  heroImageUrl: ASSET_IMAGES.hero,
  portraitImageUrl: ASSET_IMAGES.portrait,
  regionImageUrl: ASSET_IMAGES.region,
  accentColor: '#9A7B4F',
  sectionOrder: DEFAULT_SECTION_ORDER,
  hiddenSections: [],
};

export interface Property {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  neighborhood: string;
  city: string;
  state?: string;
  price: number;
  category: PropertyCategory;
  propertyType: PropertyType;
  status: PropertyStatus;
  areaSqm: number;
  bedrooms: number;
  suites?: number;
  bathrooms?: number;
  parkingSpaces?: number;
  coverImage?: string;
  gallery?: string[];
  floorPlans?: string[];
  videoUrl?: string;
  features?: string[];
  featured?: boolean;
  published: boolean;
  viewsCount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LandingPage {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  template: LandingTemplate;
  propertyId?: string;
  heroImage?: string;
  headline: string;
  subheadline?: string;
  ctaText: string;
  benefits?: string[];
  seoTitle?: string;
  seoDescription?: string;
  published: boolean;
  visitsCount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Lead {
  id: string;
  name: string;
  whatsapp: string;
  email?: string;
  interest: LeadInterest;
  budgetRange?: string;
  message?: string;
  source: string;
  propertyId?: string;
  lgpdConsent: boolean;
  status: LeadStatus;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Testimonial {
  id: string;
  clientName: string;
  roleOrContext: string;
  propertyCategory?: string;
  quote: string;
  published: boolean;
  createdAt?: unknown;
}

export const leadFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Informe seu nome completo.')
    .max(120, 'Nome muito longo.'),
  whatsapp: z
    .string()
    .trim()
    .min(8, 'Informe um número de WhatsApp válido com DDD.')
    .max(30, 'Número muito longo.'),
  email: z
    .string()
    .trim()
    .max(160, 'E-mail muito longo.')
    .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Informe um e-mail válido.'),
  interest: z.enum([
    'Minha Casa Minha Vida',
    'Consórcio Imobiliário',
    'Lançamento',
    'Visita ao Imóvel',
    'Consultoria Geral',
  ]),
  budgetRange: z.string().trim().max(80).optional().default(''),
  message: z.string().trim().max(1200, 'Mensagem limitada a 1200 caracteres.').optional().default(''),
  lgpdConsent: z.literal(true, {
    message: 'É necessário concordar com o contato conforme a LGPD.',
  }),
});

export type LeadFormInput = z.infer<typeof leadFormSchema>;

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

export function formatCurrencyBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '') || '5521969138254';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function isSafeHttpOrAssetUrl(url: string | undefined): boolean {
  if (!url) return false;
  if (url.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
