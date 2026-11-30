import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Building2,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquareQuote,
  Plus,
  QrCode,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { QRCodeSVG } from 'qrcode.react';
import { MediaUploadField, MultiMediaUploadField } from '../components/MediaUploader';
import { useApp } from '../context/AppContext';
import {
  createEditableTemplateShowcase,
  deleteLandingPage,
  deleteLeadAdmin,
  deleteProperty,
  deleteTestimonial,
  saveLandingPage,
  saveProperty,
  saveSiteConfig,
  saveTestimonial,
  subscribeAllLandingPagesAdmin,
  subscribeAllLeadsAdmin,
  subscribeAllPropertiesAdmin,
  subscribeAllTestimonialsAdmin,
  updateLeadAdmin,
} from '../lib/firestoreService';
import {
  ASSET_IMAGES,
  DEFAULT_SECTION_ORDER,
  HOME_SECTION_LABELS,
  buildWhatsAppLink,
  formatCurrencyBRL,
  slugify,
  type LandingPage,
  type LandingTemplate,
  type Lead,
  type LeadStatus,
  type Property,
  type PropertyCategory,
  type PropertyStatus,
  type PropertyType,
  type SiteConfig,
  type Testimonial,
} from '../types/domain';

type AdminTab = 'overview' | 'properties' | 'landing' | 'leads' | 'content' | 'testimonials';

const CHART_COLORS = ['#14181F', '#9A7B4F', '#126149', '#525866', '#C2A06B', '#2F6F5E'];

const LANDING_TEMPLATES: LandingTemplate[] = [
  'Luxo',
  'Moderno',
  'Lançamento',
  'Familiar',
  'Investimento',
  'Comercial',
];

const LEAD_STATUSES: LeadStatus[] = [
  'Novo',
  'Em Atendimento',
  'Qualificado',
  'Agendado',
  'Convertido',
  'Arquivado',
];

export function AdminDashboardPage() {
  const { user, authReady, isAdmin, mustChangePassword, siteConfig, signOutUser, completePasswordUpdate } =
    useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [properties, setProperties] = useState<Property[]>([]);
  const [landingPages, setLandingPages] = useState<LandingPage[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [toast, setToast] = useState('');

  // Redirect if not authorized
  useEffect(() => {
    if (authReady && (!user || !isAdmin || mustChangePassword)) {
      navigate('/admin/login', { replace: true });
    }
  }, [authReady, user, isAdmin, mustChangePassword, navigate]);

  // Real-time Admin Firestore subscriptions
  useEffect(() => {
    if (!authReady || !user || !isAdmin || mustChangePassword) return;
    const u1 = subscribeAllPropertiesAdmin(setProperties);
    const u2 = subscribeAllLandingPagesAdmin(setLandingPages);
    const u3 = subscribeAllLeadsAdmin(setLeads);
    const u4 = subscribeAllTestimonialsAdmin(setTestimonials);
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, [authReady, user, isAdmin, mustChangePassword]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  // --- Property Form State ---
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [propFormOpen, setPropFormOpen] = useState(false);
  const [pTitle, setPTitle] = useState('');
  const [pSlug, setPSlug] = useState('');
  const [pSubtitle, setPSubtitle] = useState('');
  const [pDescription, setPDescription] = useState('');
  const [pNeighborhood, setPNeighborhood] = useState('');
  const [pCity, setPCity] = useState('Rio de Janeiro');
  const [pState, setPState] = useState('RJ');
  const [pPrice, setPPrice] = useState('');
  const [pCategory, setPCategory] = useState<PropertyCategory>('MCMV');
  const [pType, setPType] = useState<PropertyType>('Apartamento');
  const [pStatus, setPStatus] = useState<PropertyStatus>('Lançamento');
  const [pArea, setPArea] = useState('');
  const [pBeds, setPBeds] = useState('2');
  const [pSuites, setPSuites] = useState('0');
  const [pBaths, setPBaths] = useState('1');
  const [pParking, setPParking] = useState('1');
  const [pCover, setPCover] = useState<string>(ASSET_IMAGES.mcmv);
  const [pGallery, setPGallery] = useState<string[]>([]);
  const [pFloorPlans, setPFloorPlans] = useState<string[]>([]);
  const [pVideoUrl, setPVideoUrl] = useState('');
  const [pFeaturesText, setPFeaturesText] = useState('');
  const [pFeatured, setPFeatured] = useState(true);
  const [pPublished, setPPublished] = useState(true);
  const [savingProp, setSavingProp] = useState(false);

  const openNewProperty = () => {
    setEditingProperty(null);
    setPTitle('');
    setPSlug('');
    setPSubtitle('');
    setPDescription('');
    setPNeighborhood('');
    setPCity('Rio de Janeiro');
    setPState('RJ');
    setPPrice('');
    setPCategory('MCMV');
    setPType('Apartamento');
    setPStatus('Lançamento');
    setPArea('48');
    setPBeds('2');
    setPSuites('0');
    setPBaths('1');
    setPParking('1');
    setPCover('');
    setPGallery([]);
    setPFloorPlans([]);
    setPVideoUrl('');
    setPFeaturesText('Minha Casa Minha Vida, Área de Lazer, Portaria 24h');
    setPFeatured(true);
    setPPublished(true);
    setPropFormOpen(true);
  };

  const openEditProperty = (p: Property) => {
    setEditingProperty(p);
    setPTitle(p.title);
    setPSlug(p.slug);
    setPSubtitle(p.subtitle || '');
    setPDescription(p.description);
    setPNeighborhood(p.neighborhood);
    setPCity(p.city);
    setPState(p.state || 'RJ');
    setPPrice(String(p.price));
    setPCategory(p.category);
    setPType(p.propertyType);
    setPStatus(p.status);
    setPArea(String(p.areaSqm));
    setPBeds(String(p.bedrooms));
    setPSuites(String(p.suites ?? 0));
    setPBaths(String(p.bathrooms ?? 1));
    setPParking(String(p.parkingSpaces ?? 0));
    setPCover(p.coverImage || '');
    setPGallery(p.gallery || []);
    setPFloorPlans(p.floorPlans || []);
    setPVideoUrl(p.videoUrl || '');
    setPFeaturesText((p.features || []).join(', '));
    setPFeatured(Boolean(p.featured));
    setPPublished(p.published);
    setPropFormOpen(true);
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProp(true);
    try {
      await saveProperty(
        {
          slug: editingProperty ? editingProperty.slug : slugify(pSlug || pTitle),
          title: pTitle,
          subtitle: pSubtitle,
          description: pDescription,
          neighborhood: pNeighborhood,
          city: pCity,
          state: pState,
          price: Number(pPrice) || 0,
          category: pCategory,
          propertyType: pType,
          status: pStatus,
          areaSqm: Number(pArea) || 0,
          bedrooms: Number(pBeds) || 0,
          suites: Number(pSuites) || 0,
          bathrooms: Number(pBaths) || 1,
          parkingSpaces: Number(pParking) || 0,
          coverImage: pCover,
          gallery: pGallery,
          floorPlans: pFloorPlans,
          videoUrl: pVideoUrl,
          features: pFeaturesText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          featured: pFeatured,
          published: pPublished,
          viewsCount: editingProperty?.viewsCount ?? 0,
        },
        editingProperty?.id,
        editingProperty?.createdAt,
      );
      setPropFormOpen(false);
      notify(editingProperty ? 'Imóvel atualizado com sucesso.' : 'Imóvel cadastrado na vitrine.');
    } finally {
      setSavingProp(false);
    }
  };

  // --- Landing Page Generator State ---
  const [lpFormOpen, setLpFormOpen] = useState(false);
  const [editingLp, setEditingLp] = useState<LandingPage | null>(null);
  const [lpTitle, setLpTitle] = useState('');
  const [lpSlug, setLpSlug] = useState('');
  const [lpTemplate, setLpTemplate] = useState<LandingTemplate>('Luxo');
  const [lpPropertyId, setLpPropertyId] = useState('');
  const [lpHeroImage, setLpHeroImage] = useState<string>(ASSET_IMAGES.hero);
  const [lpHeadline, setLpHeadline] = useState('');
  const [lpSubheadline, setLpSubheadline] = useState('');
  const [lpCta, setLpCta] = useState('Receber apresentação exclusiva');
  const [lpBenefitsText, setLpBenefitsText] = useState(
    'Atendimento consultivo personalizado\nSimulação completa de financiamento ou consórcio\nAcesso antecipado às melhores unidades',
  );
  const [lpSeoTitle, setLpSeoTitle] = useState('');
  const [lpSeoDesc, setLpSeoDesc] = useState('');
  const [lpPublished, setLpPublished] = useState(true);
  const [qrModalLp, setQrModalLp] = useState<LandingPage | null>(null);
  const [savingLp, setSavingLp] = useState(false);

  const openNewLp = () => {
    setEditingLp(null);
    setLpTitle('');
    setLpSlug('');
    setLpTemplate('Luxo');
    setLpPropertyId('');
    setLpHeroImage(ASSET_IMAGES.hero);
    setLpHeadline('');
    setLpSubheadline('');
    setLpCta('Receber apresentação exclusiva');
    setLpBenefitsText(
      'Atendimento consultivo personalizado\nSimulação completa de financiamento ou consórcio\nAcesso antecipado às melhores unidades',
    );
    setLpSeoTitle('');
    setLpSeoDesc('');
    setLpPublished(true);
    setLpFormOpen(true);
  };

  const openEditLp = (item: LandingPage) => {
    setEditingLp(item);
    setLpTitle(item.title);
    setLpSlug(item.slug);
    setLpTemplate(item.template);
    setLpPropertyId(item.propertyId || '');
    setLpHeroImage(item.heroImage || ASSET_IMAGES.hero);
    setLpHeadline(item.headline);
    setLpSubheadline(item.subheadline || '');
    setLpCta(item.ctaText);
    setLpBenefitsText((item.benefits || []).join('\n'));
    setLpSeoTitle(item.seoTitle || '');
    setLpSeoDesc(item.seoDescription || '');
    setLpPublished(item.published);
    setLpFormOpen(true);
  };

  const handleSaveLp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLp(true);
    try {
      await saveLandingPage(
        {
          slug: editingLp ? editingLp.slug : slugify(lpSlug || lpTitle),
          title: lpTitle,
          subtitle: lpSubheadline,
          template: lpTemplate,
          propertyId: lpPropertyId,
          heroImage: lpHeroImage,
          headline: lpHeadline,
          subheadline: lpSubheadline,
          ctaText: lpCta,
          benefits: lpBenefitsText
            .split('\n')
            .map((b) => b.trim())
            .filter(Boolean),
          seoTitle: lpSeoTitle || lpTitle,
          seoDescription: lpSeoDesc || lpSubheadline,
          published: lpPublished,
          visitsCount: editingLp?.visitsCount ?? 0,
        },
        editingLp?.id,
        editingLp?.createdAt,
      );
      setLpFormOpen(false);
      notify(editingLp ? 'Landing Page republicada preservando a URL.' : 'Landing Page criada!');
    } finally {
      setSavingLp(false);
    }
  };

  // --- Leads Management ---
  const [leadFilterStatus, setLeadFilterStatus] = useState<string>('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [leadNotesDraft, setLeadNotesDraft] = useState('');
  const [leadStatusDraft, setLeadStatusDraft] = useState<LeadStatus>('Novo');

  const filteredLeads = useMemo(() => {
    if (!leadFilterStatus) return leads;
    return leads.filter((l) => l.status === leadFilterStatus);
  }, [leads, leadFilterStatus]);

  const exportLeadsCsv = () => {
    const header = ['Nome', 'WhatsApp', 'Email', 'Interesse', 'Faixa', 'Origem', 'Status', 'Notas'];
    const rows = filteredLeads.map((l) => [
      `"${l.name.replace(/"/g, '""')}"`,
      `"${l.whatsapp}"`,
      `"${l.email || ''}"`,
      `"${l.interest}"`,
      `"${l.budgetRange || ''}"`,
      `"${l.source}"`,
      `"${l.status}"`,
      `"${(l.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-marcelo-arouca-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- Site Identity & Sections Editor ---
  const [cfgDraft, setCfgDraft] = useState<SiteConfig>(siteConfig);
  const [savingCfg, setSavingCfg] = useState(false);

  useEffect(() => {
    setCfgDraft(siteConfig);
  }, [siteConfig]);

  const moveSection = (index: number, direction: -1 | 1) => {
    const order = [...(cfgDraft.sectionOrder || DEFAULT_SECTION_ORDER)];
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    [order[index], order[target]] = [order[target], order[index]];
    setCfgDraft({ ...cfgDraft, sectionOrder: order });
  };

  const toggleSectionVisibility = (key: string) => {
    const hidden = new Set(cfgDraft.hiddenSections || []);
    if (hidden.has(key)) hidden.delete(key);
    else hidden.add(key);
    setCfgDraft({ ...cfgDraft, hiddenSections: Array.from(hidden) });
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCfg(true);
    try {
      await saveSiteConfig(cfgDraft);
      notify('Identidade e configurações publicadas ao vivo.');
    } finally {
      setSavingCfg(false);
    }
  };

  // --- Testimonials ---
  const [tClient, setTClient] = useState('');
  const [tContext, setTContext] = useState('');
  const [tCategory, setTCategory] = useState('Minha Casa Minha Vida');
  const [tQuote, setTQuote] = useState('');
  const [savingTest, setSavingTest] = useState(false);

  // --- Password Update ---
  const [newPwd, setNewPwd] = useState('');

  // --- Analytics Data for Recharts ---
  const leadsByInterestData = useMemo(() => {
    const counts: Record<string, number> = {};
    leads.forEach((l) => {
      counts[l.interest] = (counts[l.interest] || 0) + 1;
    });
    return Object.entries(counts).map(([name, total]) => ({ name, total }));
  }, [leads]);

  const leadsByStatusData = useMemo(() => {
    const counts: Record<string, number> = {};
    leads.forEach((l) => {
      counts[l.status] = (counts[l.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [leads]);

  if (!authReady || !user || !isAdmin || mustChangePassword) {
    return null;
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Visão Geral & Relatórios', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'properties', label: 'Imóveis & Vitrine', icon: <Building2 className="w-4 h-4" /> },
    { id: 'landing', label: 'Gerar Landing Page', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'leads', label: 'Leads & Captação', icon: <Users className="w-4 h-4" /> },
    { id: 'content', label: 'Identidade & Seções', icon: <Settings className="w-4 h-4" /> },
    { id: 'testimonials', label: 'Depoimentos & Segurança', icon: <MessageSquareQuote className="w-4 h-4" /> },
  ];

  const publishedCount = properties.filter((p) => p.published).length;
  const newLeadsCount = leads.filter((l) => l.status === 'Novo').length;

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#14181F] flex">
      {/* Desktop & Mobile Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[260px] bg-[#0D1014] text-white flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-white/10">
            <div>
              <p className="font-display text-xl font-semibold leading-none">
                {siteConfig.brokerName}
              </p>
              <p className="text-[11px] text-white/45 mt-1">Painel Interno</p>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-white/60 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#9A7B4F] text-white'
                      : 'text-white/70 hover:text-white hover:bg-white/6'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-3">
          <Link
            to="/"
            target="_blank"
            className="w-full inline-flex items-center justify-between px-3.5 py-2 text-xs text-white/75 hover:text-white bg-white/5"
          >
            <span>Ver site público</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <div className="px-1 text-[11px] text-white/45 truncate">{user.email}</div>
          <button
            type="button"
            onClick={signOutUser}
            className="w-full inline-flex items-center gap-2 px-3.5 py-2 text-xs text-white/70 hover:text-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Encerrar sessão
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-black/8 px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir navegação"
              className="lg:hidden p-2 -ml-2 text-[#14181F]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs text-[#525866]">
              Administração /{' '}
              <strong className="text-[#14181F] font-semibold">
                {navItems.find((n) => n.id === tab)?.label}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setTab('landing');
                openNewLp();
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 bg-[#126149] text-white text-xs font-semibold hover:bg-[#0E4D3A] cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              GERAR LANDING PAGE
            </button>
          </div>
        </header>

        {toast && (
          <div className="bg-[#126149] text-white text-xs font-medium px-6 py-2.5 flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 max-w-[1280px] w-full mx-auto space-y-8">
          {/* TAB 1: OVERVIEW & CHARTS */}
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-black/8 p-6 space-y-1">
                  <p className="text-xs text-[#525866]">Imóveis publicados</p>
                  <p className="font-mono text-3xl font-semibold tabular-nums">{publishedCount}</p>
                </div>
                <div className="bg-white border border-black/8 p-6 space-y-1">
                  <p className="text-xs text-[#525866]">Total de leads captados</p>
                  <p className="font-mono text-3xl font-semibold tabular-nums">{leads.length}</p>
                </div>
                <div className="bg-white border border-black/8 p-6 space-y-1">
                  <p className="text-xs text-[#525866]">Leads novos aguardando</p>
                  <p className="font-mono text-3xl font-semibold text-[#126149] tabular-nums">
                    {newLeadsCount}
                  </p>
                </div>
                <div className="bg-white border border-black/8 p-6 space-y-1">
                  <p className="text-xs text-[#525866]">Landing Pages ativas</p>
                  <p className="font-mono text-3xl font-semibold tabular-nums">
                    {landingPages.filter((lp) => lp.published).length}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-black/8 p-6 space-y-4">
                  <h2 className="font-display text-2xl font-semibold">Leads por interesse</h2>
                  {leadsByInterestData.length > 0 ? (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={leadsByInterestData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Bar dataKey="total" fill="#126149" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="text-xs text-[#525866] py-16 text-center">
                      Os gráficos serão preenchidos conforme novos contatos forem enviados pelo site.
                    </p>
                  )}
                </div>

                <div className="bg-white border border-black/8 p-6 space-y-4">
                  <h2 className="font-display text-2xl font-semibold">Funil de atendimento</h2>
                  {leadsByStatusData.length > 0 ? (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={leadsByStatusData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={88}
                            label
                          >
                            {leadsByStatusData.map((_, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={CHART_COLORS[index % CHART_COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="text-xs text-[#525866] py-16 text-center">
                      Nenhum lead registrado ainda.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PROPERTIES */}
          {tab === 'properties' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl font-semibold">Imóveis &amp; Empreendimentos</h1>
                  <p className="text-xs text-[#525866]">
                    Gerencie todos os empreendimentos exibidos na vitrine pública.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {properties.length === 0 && (
                    <button
                      type="button"
                      onClick={async () => {
                        await createEditableTemplateShowcase();
                        notify('3 modelos editáveis adicionados ao Firestore.');
                      }}
                      className="px-4 py-2.5 border border-black/15 bg-white text-xs font-semibold hover:border-black/35 cursor-pointer"
                    >
                      Carregar 3 modelos editáveis
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={openNewProperty}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14181F] text-white text-xs font-semibold hover:bg-[#9A7B4F] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Novo imóvel
                  </button>
                </div>
              </div>

              {propFormOpen && (
                <form
                  onSubmit={handleSaveProperty}
                  className="bg-white border border-black/12 p-6 sm:p-8 space-y-5"
                >
                  <div className="flex items-center justify-between border-b border-black/8 pb-4">
                    <h2 className="font-display text-2xl font-semibold">
                      {editingProperty ? 'Editar imóvel' : 'Cadastrar empreendimento'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setPropFormOpen(false)}
                      className="text-xs text-[#525866] hover:text-[#14181F] cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">Nome do empreendimento *</label>
                      <input
                        type="text"
                        required
                        value={pTitle}
                        onChange={(e) => setPTitle(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Slug da URL {editingProperty ? '(preservado)' : '(opcional)'}
                      </label>
                      <input
                        type="text"
                        disabled={Boolean(editingProperty)}
                        value={pSlug}
                        onChange={(e) => setPSlug(e.target.value)}
                        placeholder="ex: parque-verde-jacarepagua"
                        className="w-full border border-black/15 px-3 py-2 text-sm disabled:bg-black/5"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Valor (R$) *</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={pPrice}
                        onChange={(e) => setPPrice(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Subtítulo comercial</label>
                    <input
                      type="text"
                      value={pSubtitle}
                      onChange={(e) => setPSubtitle(e.target.value)}
                      className="w-full border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">Modalidade *</label>
                      <select
                        value={pCategory}
                        onChange={(e) => setPCategory(e.target.value as PropertyCategory)}
                        className="w-full border border-black/15 px-3 py-2 text-sm"
                      >
                        <option value="MCMV">Minha Casa Minha Vida (MCMV)</option>
                        <option value="Lançamento">Lançamento</option>
                        <option value="Consórcio">Consórcio</option>
                        <option value="Pronto">Pronto</option>
                        <option value="Alto Padrão">Alto Padrão</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Tipologia *</label>
                      <select
                        value={pType}
                        onChange={(e) => setPType(e.target.value as PropertyType)}
                        className="w-full border border-black/15 px-3 py-2 text-sm"
                      >
                        <option value="Apartamento">Apartamento</option>
                        <option value="Casa">Casa</option>
                        <option value="Cobertura">Cobertura</option>
                        <option value="Terreno">Terreno</option>
                        <option value="Comercial">Comercial</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Situação *</label>
                      <select
                        value={pStatus}
                        onChange={(e) => setPStatus(e.target.value as PropertyStatus)}
                        className="w-full border border-black/15 px-3 py-2 text-sm"
                      >
                        <option value="Lançamento">Lançamento</option>
                        <option value="Em Obras">Em Obras</option>
                        <option value="Pronto para Morar">Pronto para Morar</option>
                        <option value="Oportunidade">Oportunidade</option>
                        <option value="Vendido">Vendido</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">Bairro *</label>
                      <input
                        type="text"
                        required
                        value={pNeighborhood}
                        onChange={(e) => setPNeighborhood(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Cidade *</label>
                      <input
                        type="text"
                        required
                        value={pCity}
                        onChange={(e) => setPCity(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Estado (UF)</label>
                      <input
                        type="text"
                        value={pState}
                        onChange={(e) => setPState(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">Área (m²) *</label>
                      <input
                        type="number"
                        required
                        min={0}
                        value={pArea}
                        onChange={(e) => setPArea(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Quartos *</label>
                      <input
                        type="number"
                        required
                        min={0}
                        value={pBeds}
                        onChange={(e) => setPBeds(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Suítes</label>
                      <input
                        type="number"
                        min={0}
                        value={pSuites}
                        onChange={(e) => setPSuites(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Banheiros</label>
                      <input
                        type="number"
                        min={0}
                        value={pBaths}
                        onChange={(e) => setPBaths(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Vagas</label>
                      <input
                        type="number"
                        min={0}
                        value={pParking}
                        onChange={(e) => setPParking(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <MediaUploadField
                      label="Foto de Capa do Empreendimento"
                      value={pCover}
                      onChange={setPCover}
                      folder="properties/covers"
                      accept="image/*"
                      maxDimension={1920}
                      helperText="Envie direto do celular ou computador. Comprimida automaticamente em WebP de alta definição."
                    />
                    <MediaUploadField
                      label="Vídeo do Empreendimento (opcional)"
                      value={pVideoUrl}
                      onChange={setPVideoUrl}
                      folder="properties/videos"
                      accept="video/*"
                      allowManualUrl
                      helperText="Envie vídeo MP4/WebM/MOV direto do dispositivo (otimizado no envio) ou cole link do YouTube."
                    />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <MultiMediaUploadField
                      label="Galeria de Fotos"
                      urls={pGallery}
                      onChange={setPGallery}
                      folder="properties/gallery"
                      maxItems={12}
                      maxDimension={1920}
                      helperText="Selecione até 12 fotos do dispositivo. Todas são comprimidas com alta nitidez no Vercel Blob."
                    />
                    <MultiMediaUploadField
                      label="Plantas Humanizadas / Técnicas"
                      urls={pFloorPlans}
                      onChange={setPFloorPlans}
                      folder="properties/floor-plans"
                      maxItems={6}
                      maxDimension={2400}
                      helperText="Envie até 6 imagens de plantas (até 2400px para preservar cotas e medidas)."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Diferenciais (separados por vírgula)
                    </label>
                    <input
                      type="text"
                      value={pFeaturesText}
                      onChange={(e) => setPFeaturesText(e.target.value)}
                      className="w-full border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Descrição completa *</label>
                    <textarea
                      rows={4}
                      required
                      minLength={10}
                      value={pDescription}
                      onChange={(e) => setPDescription(e.target.value)}
                      className="w-full border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-6">
                    <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pPublished}
                        onChange={(e) => setPPublished(e.target.checked)}
                        className="accent-[#126149]"
                      />
                      Publicado na vitrine
                    </label>
                    <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pFeatured}
                        onChange={(e) => setPFeatured(e.target.checked)}
                        className="accent-[#9A7B4F]"
                      />
                      Destacar na página inicial
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={savingProp}
                    className="px-6 py-3 bg-[#126149] text-white text-xs font-semibold hover:bg-[#0E4D3A] cursor-pointer"
                  >
                    {savingProp ? 'Salvando...' : 'Salvar imóvel'}
                  </button>
                </form>
              )}

              <div className="bg-white border border-black/8 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAFAF8] border-b border-black/8 text-[#525866]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Empreendimento</th>
                      <th className="py-3 px-4 font-semibold">Modalidade</th>
                      <th className="py-3 px-4 font-semibold">Localização</th>
                      <th className="py-3 px-4 font-semibold text-right">Valor</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/6">
                    {properties.map((p) => (
                      <tr key={p.id} className="hover:bg-[#FAFAF8]">
                        <td className="py-3 px-4 font-medium text-[#14181F]">
                          {p.title}
                          <div className="text-[11px] text-[#525866] font-mono">/{p.slug}</div>
                        </td>
                        <td className="py-3 px-4">{p.category}</td>
                        <td className="py-3 px-4">
                          {p.neighborhood}, {p.city}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {formatCurrencyBRL(p.price)}
                        </td>
                        <td className="py-3 px-4">
                          {p.published ? 'Publicado' : 'Rascunho'} · {p.status}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-3">
                          <Link
                            to={`/imovel/${p.slug}`}
                            target="_blank"
                            className="text-[#525866] hover:text-[#14181F]"
                          >
                            Ver
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditProperty(p)}
                            className="font-semibold text-[#9A7B4F] hover:underline cursor-pointer"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteProperty(p.id);
                              notify('Imóvel removido.');
                            }}
                            className="text-red-600 hover:underline cursor-pointer"
                          >
                            Excluir
                          </button>
                        </td>
                      </tr>
                    ))}
                    {properties.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-[#525866]">
                          Nenhum imóvel cadastrado ainda. Clique em "Novo imóvel" ou carregue os
                          modelos editáveis.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: LANDING PAGE GENERATOR */}
          {tab === 'landing' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl font-semibold">Gerador de Landing Pages</h1>
                  <p className="text-xs text-[#525866]">
                    Crie páginas exclusivas de campanha com URL própria, Open Graph e QR Code.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewLp}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#126149] text-white text-xs font-semibold hover:bg-[#0E4D3A] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  GERAR LANDING PAGE
                </button>
              </div>

              {lpFormOpen && (
                <form
                  onSubmit={handleSaveLp}
                  className="bg-white border border-black/12 p-6 sm:p-8 space-y-5"
                >
                  <div className="flex items-center justify-between border-b border-black/8 pb-4">
                    <h2 className="font-display text-2xl font-semibold">
                      {editingLp ? 'Editar Landing Page (slug preservado)' : 'Nova Landing Page'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setLpFormOpen(false)}
                      className="text-xs text-[#525866] cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-2">Modelo visual *</label>
                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                      {LANDING_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl}
                          type="button"
                          onClick={() => setLpTemplate(tpl)}
                          className={`py-2 px-3 text-xs font-semibold border cursor-pointer ${
                            lpTemplate === tpl
                              ? 'bg-[#14181F] text-white border-[#14181F]'
                              : 'bg-[#FAFAF8] text-[#14181F] border-black/12'
                          }`}
                        >
                          {tpl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">Título da campanha *</label>
                      <input
                        type="text"
                        required
                        value={lpTitle}
                        onChange={(e) => setLpTitle(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Slug da URL {editingLp ? '(preservado)' : '(automático ou personalizado)'}
                      </label>
                      <input
                        type="text"
                        disabled={Boolean(editingLp)}
                        value={lpSlug}
                        onChange={(e) => setLpSlug(e.target.value)}
                        placeholder="ex: oportunidade-mcmv-barra"
                        className="w-full border border-black/15 px-3 py-2 text-sm disabled:bg-black/5"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Vincular imóvel (opcional)
                      </label>
                      <select
                        value={lpPropertyId}
                        onChange={(e) => setLpPropertyId(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm"
                      >
                        <option value="">Campanha geral / consultoria</option>
                        {properties.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">Headline principal *</label>
                      <input
                        type="text"
                        required
                        value={lpHeadline}
                        onChange={(e) => setLpHeadline(e.target.value)}
                        placeholder="Ex: Conquiste seu 2 quartos com subsídio MCMV"
                        className="w-full border border-black/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Texto do CTA *</label>
                      <input
                        type="text"
                        required
                        value={lpCta}
                        onChange={(e) => setLpCta(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Subheadline</label>
                    <textarea
                      rows={2}
                      value={lpSubheadline}
                      onChange={(e) => setLpSubheadline(e.target.value)}
                      className="w-full border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <MediaUploadField
                      label="Imagem de destaque da Landing Page"
                      value={lpHeroImage}
                      onChange={setLpHeroImage}
                      folder="landing-pages"
                      accept="image/*"
                      maxDimension={1920}
                    />
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Benefícios (1 por linha)
                      </label>
                      <textarea
                        rows={3}
                        value={lpBenefitsText}
                        onChange={(e) => setLpBenefitsText(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">SEO Title (Open Graph)</label>
                      <input
                        type="text"
                        value={lpSeoTitle}
                        onChange={(e) => setLpSeoTitle(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">SEO Description</label>
                      <input
                        type="text"
                        value={lpSeoDesc}
                        onChange={(e) => setLpSeoDesc(e.target.value)}
                        className="w-full border border-black/15 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lpPublished}
                      onChange={(e) => setLpPublished(e.target.checked)}
                      className="accent-[#126149]"
                    />
                    Publicar imediatamente
                  </label>

                  <div>
                    <button
                      type="submit"
                      disabled={savingLp}
                      className="px-6 py-3 bg-[#126149] text-white text-xs font-semibold hover:bg-[#0E4D3A] cursor-pointer"
                    >
                      {savingLp ? 'Publicando...' : 'Publicar Landing Page'}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {landingPages.map((lp) => {
                  const fullUrl = `${window.location.origin}/lp/${lp.slug}`;
                  return (
                    <div
                      key={lp.id}
                      className="bg-white border border-black/8 p-6 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <p className="text-xs text-[#9A7B4F] font-semibold">
                          {lp.template} · {lp.published ? 'Publicada' : 'Rascunho'}
                        </p>
                        <h3 className="font-display text-2xl font-semibold">{lp.title}</h3>
                        <p className="text-xs font-mono text-[#525866]">/lp/{lp.slug}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-black/8 text-xs">
                        <Link
                          to={`/lp/${lp.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#14181F] text-white font-medium"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Abrir
                        </Link>
                        <button
                          type="button"
                          onClick={async () => {
                            await navigator.clipboard.writeText(fullUrl);
                            notify('URL copiada!');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-black/15 font-medium cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          Copiar link
                        </button>
                        <button
                          type="button"
                          onClick={() => setQrModalLp(lp)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-black/15 font-medium cursor-pointer"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          QR Code
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditLp(lp)}
                          className="px-3 py-1.5 text-[#9A7B4F] font-semibold hover:underline cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteLandingPage(lp.id);
                            notify('Landing Page excluída.');
                          }}
                          className="px-2 py-1.5 text-red-600 hover:underline cursor-pointer ml-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {landingPages.length === 0 && (
                  <div className="md:col-span-2 bg-white border border-black/8 p-10 text-center text-xs text-[#525866]">
                    Nenhuma Landing Page gerada ainda. Clique em GERAR LANDING PAGE para criar a
                    primeira campanha.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: LEADS */}
          {tab === 'leads' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl font-semibold">Leads &amp; Captação</h1>
                  <p className="text-xs text-[#525866]">
                    Contatos registrados pelos formulários do site e landing pages.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={leadFilterStatus}
                    onChange={(e) => setLeadFilterStatus(e.target.value)}
                    className="bg-white border border-black/12 px-3 py-2 text-xs"
                  >
                    <option value="">Todos os status</option>
                    {LEAD_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={exportLeadsCsv}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-black/15 text-xs font-semibold hover:border-black/35 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Exportar CSV
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 bg-white border border-black/8 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAFAF8] border-b border-black/8 text-[#525866]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Cliente</th>
                        <th className="py-3 px-4 font-semibold">Interesse</th>
                        <th className="py-3 px-4 font-semibold">Origem</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/6">
                      {filteredLeads.map((lead) => (
                        <tr key={lead.id} className="hover:bg-[#FAFAF8]">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#14181F]">{lead.name}</p>
                            <p className="font-mono text-[11px] text-[#525866]">{lead.whatsapp}</p>
                          </td>
                          <td className="py-3 px-4">
                            {lead.interest}
                            {lead.budgetRange && (
                              <div className="text-[11px] text-[#525866]">{lead.budgetRange}</div>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px]">{lead.source}</td>
                          <td className="py-3 px-4 font-medium">{lead.status}</td>
                          <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                            <a
                              href={buildWhatsAppLink(
                                lead.whatsapp,
                                `Olá ${lead.name}, aqui é ${siteConfig.brokerName}. Recebi sua mensagem sobre ${lead.interest}.`,
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#126149] font-semibold hover:underline"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              WhatsApp
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedLead(lead);
                                setLeadStatusDraft(lead.status);
                                setLeadNotesDraft(lead.notes || '');
                              }}
                              className="font-semibold text-[#9A7B4F] hover:underline cursor-pointer"
                            >
                              Atender
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredLeads.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-10 text-center text-[#525866]">
                            Nenhum lead encontrado.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="lg:col-span-4 bg-white border border-black/8 p-6 space-y-4">
                  {selectedLead ? (
                    <>
                      <div className="flex items-start justify-between border-b border-black/8 pb-3">
                        <div>
                          <h3 className="font-display text-2xl font-semibold">
                            {selectedLead.name}
                          </h3>
                          <p className="font-mono text-xs text-[#525866]">
                            {selectedLead.whatsapp}
                          </p>
                          {selectedLead.email && (
                            <p className="text-xs text-[#525866]">{selectedLead.email}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedLead(null)}
                          className="text-xs text-[#525866]"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {selectedLead.message && (
                        <div className="bg-[#FAFAF8] p-3 text-xs text-[#525866] leading-relaxed">
                          “{selectedLead.message}”
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-medium mb-1">Status</label>
                        <select
                          value={leadStatusDraft}
                          onChange={(e) => setLeadStatusDraft(e.target.value as LeadStatus)}
                          className="w-full border border-black/15 px-3 py-2 text-sm"
                        >
                          {LEAD_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-1">Anotações internas</label>
                        <textarea
                          rows={4}
                          value={leadNotesDraft}
                          onChange={(e) => setLeadNotesDraft(e.target.value)}
                          className="w-full border border-black/15 px-3 py-2 text-xs"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await updateLeadAdmin(selectedLead, {
                              status: leadStatusDraft,
                              notes: leadNotesDraft,
                            });
                            notify('Atendimento atualizado.');
                          }}
                          className="px-4 py-2 bg-[#126149] text-white text-xs font-semibold cursor-pointer"
                        >
                          Salvar atendimento
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteLeadAdmin(selectedLead.id);
                            setSelectedLead(null);
                            notify('Lead removido.');
                          }}
                          className="text-xs text-red-600 hover:underline cursor-pointer"
                        >
                          Excluir
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="py-10 text-center text-xs text-[#525866] space-y-2">
                      <FileText className="w-6 h-6 mx-auto text-[#9A7B4F]" />
                      <p>Selecione um lead na tabela para atualizar status e anotações.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SITE IDENTITY & SECTION ORDER */}
          {tab === 'content' && (
            <form onSubmit={handleSaveConfig} className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl font-semibold">
                    Identidade, Contatos &amp; Seções da Home
                  </h1>
                  <p className="text-xs text-[#525866]">
                    Edite nome, bio, WhatsApp, CRECI, imagens e ordem das seções do site público.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingCfg}
                  className="px-6 py-2.5 bg-[#126149] text-white text-xs font-semibold hover:bg-[#0E4D3A] cursor-pointer"
                >
                  {savingCfg ? 'Salvando...' : 'Publicar alterações'}
                </button>
              </div>

              <div className="bg-white border border-black/8 p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-2xl font-semibold border-b border-black/8 pb-3">
                  Identidade Profissional
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Nome profissional</label>
                    <input
                      type="text"
                      value={cfgDraft.brokerName}
                      onChange={(e) => setCfgDraft({ ...cfgDraft, brokerName: e.target.value })}
                      className="w-full border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Título</label>
                    <input
                      type="text"
                      value={cfgDraft.brokerTitle}
                      onChange={(e) => setCfgDraft({ ...cfgDraft, brokerTitle: e.target.value })}
                      className="w-full border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Username (@)</label>
                    <input
                      type="text"
                      value={cfgDraft.username}
                      onChange={(e) => setCfgDraft({ ...cfgDraft, username: e.target.value })}
                      className="w-full border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Cargo / Posicionamento</label>
                    <input
                      type="text"
                      value={cfgDraft.roleTitle}
                      onChange={(e) => setCfgDraft({ ...cfgDraft, roleTitle: e.target.value })}
                      className="w-full border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Especialidade</label>
                    <input
                      type="text"
                      value={cfgDraft.specialty}
                      onChange={(e) => setCfgDraft({ ...cfgDraft, specialty: e.target.value })}
                      className="w-full border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Frase de destaque (Hero)</label>
                  <input
                    type="text"
                    value={cfgDraft.headline}
                    onChange={(e) => setCfgDraft({ ...cfgDraft, headline: e.target.value })}
                    className="w-full border border-black/15 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Subtítulo do Hero</label>
                  <textarea
                    rows={2}
                    value={cfgDraft.subheadline}
                    onChange={(e) => setCfgDraft({ ...cfgDraft, subheadline: e.target.value })}
                    className="w-full border border-black/15 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Biografia completa</label>
                  <textarea
                    rows={3}
                    value={cfgDraft.bio}
                    onChange={(e) => setCfgDraft({ ...cfgDraft, bio: e.target.value })}
                    className="w-full border border-black/15 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="bg-white border border-black/8 p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-2xl font-semibold border-b border-black/8 pb-3">
                  Contatos, CRECI &amp; Redes Sociais
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      WhatsApp (somente números, ex: 5521969138254)
                    </label>
                    <input
                      type="text"
                      value={cfgDraft.whatsapp}
                      onChange={(e) => setCfgDraft({ ...cfgDraft, whatsapp: e.target.value })}
                      className="w-full border border-black/15 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">WhatsApp formatado</label>
                    <input
                      type="text"
                      value={cfgDraft.whatsappDisplay}
                      onChange={(e) => setCfgDraft({ ...cfgDraft, whatsappDisplay: e.target.value })}
                      className="w-full border border-black/15 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">CRECI (opcional)</label>
                    <input
                      type="text"
                      value={cfgDraft.creci}
                      onChange={(e) => setCfgDraft({ ...cfgDraft, creci: e.target.value })}
                      placeholder="Informe seu CRECI oficial"
                      className="w-full border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Instagram URL</label>
                    <input
                      type="url"
                      value={cfgDraft.instagramUrl}
                      onChange={(e) => setCfgDraft({ ...cfgDraft, instagramUrl: e.target.value })}
                      className="w-full border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">E-mail de contato</label>
                    <input
                      type="email"
                      value={cfgDraft.email}
                      onChange={(e) => setCfgDraft({ ...cfgDraft, email: e.target.value })}
                      placeholder="contato@..."
                      className="w-full border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Endereço comercial</label>
                    <input
                      type="text"
                      value={cfgDraft.address}
                      onChange={(e) => setCfgDraft({ ...cfgDraft, address: e.target.value })}
                      placeholder="Opcional"
                      className="w-full border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <MediaUploadField
                    label="Foto de Capa (Hero)"
                    value={cfgDraft.heroImageUrl}
                    onChange={(url) => setCfgDraft({ ...cfgDraft, heroImageUrl: url })}
                    folder="site/hero"
                    accept="image/*"
                    maxDimension={1920}
                  />
                  <MediaUploadField
                    label="Foto de Perfil / Retrato"
                    value={cfgDraft.portraitImageUrl}
                    onChange={(url) => setCfgDraft({ ...cfgDraft, portraitImageUrl: url })}
                    folder="site/portrait"
                    accept="image/*"
                    maxDimension={1600}
                  />
                  <MediaUploadField
                    label="Imagem Regiões de Atuação"
                    value={cfgDraft.regionImageUrl}
                    onChange={(url) => setCfgDraft({ ...cfgDraft, regionImageUrl: url })}
                    folder="site/regions"
                    accept="image/*"
                    maxDimension={1920}
                  />
                </div>
              </div>

              {/* Section Ordering & Visibility */}
              <div className="bg-white border border-black/8 p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-black/8 pb-3">
                  <LayoutGrid className="w-4 h-4 text-[#9A7B4F]" />
                  <h2 className="font-display text-2xl font-semibold">
                    Ordem &amp; Visibilidade das Seções da Home
                  </h2>
                </div>
                <div className="divide-y divide-black/6 border border-black/8">
                  {(cfgDraft.sectionOrder || DEFAULT_SECTION_ORDER).map((secKey, idx, arr) => {
                    const isHidden = (cfgDraft.hiddenSections || []).includes(secKey);
                    return (
                      <div
                        key={secKey}
                        className="flex items-center justify-between gap-4 px-4 py-3 text-xs bg-white"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-[#525866] w-6">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className={isHidden ? 'line-through text-[#525866]' : 'font-medium'}>
                            {HOME_SECTION_LABELS[secKey] || secKey}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSection(idx, -1)}
                            className="p-1.5 border border-black/10 disabled:opacity-30 cursor-pointer"
                            aria-label="Mover para cima"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === arr.length - 1}
                            onClick={() => moveSection(idx, 1)}
                            className="p-1.5 border border-black/10 disabled:opacity-30 cursor-pointer"
                            aria-label="Mover para baixo"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSectionVisibility(secKey)}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 border cursor-pointer ${
                              isHidden
                                ? 'border-black/15 text-[#525866]'
                                : 'border-[#126149] text-[#126149] font-medium'
                            }`}
                          >
                            {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            {isHidden ? 'Oculta' : 'Visível'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </form>
          )}

          {/* TAB 6: TESTIMONIALS & SECURITY */}
          {tab === 'testimonials' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-6">
                <h1 className="font-display text-3xl font-semibold">Depoimentos de Clientes</h1>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSavingTest(true);
                    try {
                      await saveTestimonial({
                        clientName: tClient,
                        roleOrContext: tContext,
                        propertyCategory: tCategory,
                        quote: tQuote,
                        published: true,
                      });
                      setTClient('');
                      setTContext('');
                      setTQuote('');
                      notify('Depoimento publicado.');
                    } finally {
                      setSavingTest(false);
                    }
                  }}
                  className="bg-white border border-black/8 p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={tClient}
                      onChange={(e) => setTClient(e.target.value)}
                      placeholder="Nome do cliente"
                      className="border border-black/15 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={tContext}
                      onChange={(e) => setTContext(e.target.value)}
                      placeholder="Ex: Compra do 1º imóvel"
                      className="border border-black/15 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={tCategory}
                      onChange={(e) => setTCategory(e.target.value)}
                      placeholder="Modalidade"
                      className="border border-black/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    minLength={10}
                    value={tQuote}
                    onChange={(e) => setTQuote(e.target.value)}
                    placeholder="Depoimento real do cliente..."
                    className="w-full border border-black/15 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={savingTest}
                    className="px-5 py-2.5 bg-[#14181F] text-white text-xs font-semibold cursor-pointer"
                  >
                    {savingTest ? 'Publicando...' : 'Adicionar depoimento'}
                  </button>
                </form>

                <div className="space-y-3">
                  {testimonials.map((t) => (
                    <div
                      key={t.id}
                      className="bg-white border border-black/8 p-5 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="text-sm text-[#14181F]">“{t.quote}”</p>
                        <p className="text-xs text-[#525866]">
                          <strong>{t.clientName}</strong> · {t.roleOrContext}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteTestimonial(t.id);
                          notify('Depoimento excluído.');
                        }}
                        className="text-xs text-red-600 hover:underline cursor-pointer shrink-0"
                      >
                        Excluir
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-black/8 p-6 space-y-4">
                  <div className="flex items-center gap-2 text-[#9A7B4F]">
                    <Shield className="w-4 h-4" />
                    <h2 className="font-display text-2xl font-semibold text-[#14181F]">
                      Segurança da Conta
                    </h2>
                  </div>
                  <p className="text-xs text-[#525866] leading-relaxed">
                    Conectado como <strong>{user.email}</strong>. Se você acessa utilizando E-mail e
                    Senha no Firebase Auth, pode atualizar sua senha aqui.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={newPwd}
                      onChange={(e) => setNewPwd(e.target.value)}
                      placeholder="Nova senha (mín. 8 caracteres)"
                      className="flex-1 border border-black/15 px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (newPwd.length < 8) {
                          notify('A senha precisa ter pelo menos 8 caracteres.');
                          return;
                        }
                        try {
                          await completePasswordUpdate(newPwd);
                          setNewPwd('');
                          notify('Senha atualizada com sucesso.');
                        } catch {
                          notify('Para trocar a senha por e-mail, entre com e-mail e senha.');
                        }
                      }}
                      className="px-4 py-2 bg-[#126149] text-white text-xs font-semibold cursor-pointer"
                    >
                      Atualizar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* QR Code Modal */}
      {qrModalLp && (
        <div
          onClick={() => setQrModalLp(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white p-8 max-w-sm w-full text-center space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setQrModalLp(null)}
              className="absolute top-3 right-3 p-2 text-[#525866]"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display text-2xl font-semibold">{qrModalLp.title}</h3>
            <div className="flex justify-center py-2">
              <QRCodeSVG value={`${window.location.origin}/lp/${qrModalLp.slug}`} size={200} />
            </div>
            <p className="text-xs font-mono text-[#525866] break-all">
              {`${window.location.origin}/lp/${qrModalLp.slug}`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
