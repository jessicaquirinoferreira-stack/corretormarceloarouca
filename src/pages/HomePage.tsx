import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Instagram,
  MapPin,
  MessageCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { PropertyCard } from '../components/PropertyCard';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import {
  ArchitecturalMaskReveal,
  ArchitecturalSection,
  BlurTextReveal,
  BorderBeamCard,
  EditorialMarquee,
  MagneticWrap,
  ScrollProgressBar,
  SmartImage,
  SplitRevealText,
  SpotlightCard,
  SubtleParallax,
} from '../components/MotionPrimitives';
import {
  ASSET_IMAGES,
  DEFAULT_SECTION_ORDER,
  buildWhatsAppLink,
} from '../types/domain';

const INSTAGRAM_HIGHLIGHTS = [
  {
    key: 'sonhos',
    title: 'Sonhos',
    subtitle: 'Primeiro imóvel com planejamento claro',
    description:
      'Do primeiro atendimento à entrega das chaves: planejamento financeiro realista pelo Minha Casa Minha Vida ou consórcio para famílias que buscam sair do aluguel com segurança.',
  },
  {
    key: 'duvidas',
    title: 'Dúvidas',
    subtitle: 'FGTS, subsídio, entrada e aprovação',
    description:
      'Explicação direta sobre composição de renda, uso do FGTS, parcelas na planta, taxas cartorárias e diferenças entre financiamento habitacional e carta de crédito.',
  },
  {
    key: 'resultados',
    title: 'Resultados',
    subtitle: 'Conquistas acompanhadas ponta a ponta',
    description:
      'Cada família tem uma realidade única. Acompanhamento próximo na análise de crédito, escolha da unidade ideal e assinatura em cartório sem surpresas.',
  },
  {
    key: 'bastidores',
    title: 'Bastidores',
    subtitle: 'Coordenação imobiliária na Swell',
    description:
      'Visitas técnicas a decorados, análise de lançamentos antes da abertura ao público e negociação direta junto às construtoras parceiras.',
  },
];

const CONSULTATIVE_DIFFERENTIALS = [
  {
    index: '01.',
    title: 'Diagnóstico Financeiro Transparente',
    body: 'Antes de visitar qualquer imóvel, estruturamos juntos a melhor engenharia de compra entre Minha Casa Minha Vida, financiamento tradicional ou consórcio imobiliário.',
  },
  {
    index: '02.',
    title: 'Especialista em Minha Casa Minha Vida',
    body: 'Domínio completo das faixas de renda, subsídios governamentais, utilização do FGTS e fluxo de aprovação bancária para agilizar seu contrato.',
  },
  {
    index: '03.',
    title: 'Estratégia com Consórcio Imobiliário',
    body: 'Planejamento sem juros bancários para aquisição patrimonial, troca de imóvel ou investimento com lances bem orientados.',
  },
  {
    index: '04.',
    title: 'Coordenação na Swell',
    body: 'Acesso antecipado a lançamentos selecionados, condições comerciais de lançamento e suporte integral da visita à assinatura.',
  },
];

export function HomePage({ onReplayIntro }: { onReplayIntro?: () => void }) {
  const { siteConfig, properties, testimonials, loadingContent } = useApp();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [searchType, setSearchType] = useState('');
  const [searchBedrooms, setSearchBedrooms] = useState('');
  const [searchMaxPrice, setSearchMaxPrice] = useState('');

  const [activeHighlight, setActiveHighlight] = useState(INSTAGRAM_HIGHLIGHTS[0].key);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const featuredProperties = useMemo(() => {
    const featured = properties.filter((p) => p.featured);
    return (featured.length > 0 ? featured : properties).slice(0, 3);
  }, [properties]);

  const launchProperties = useMemo(() => {
    return properties
      .filter((p) => p.category === 'Lançamento' || p.status === 'Lançamento')
      .slice(0, 3);
  }, [properties]);

  const whatsappDirect = buildWhatsAppLink(
    siteConfig.whatsapp,
    `Olá ${siteConfig.brokerName}, vim pelo seu site oficial e gostaria de conversar sobre imóveis.`,
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (searchCategory) params.set('categoria', searchCategory);
    if (searchType) params.set('tipo', searchType);
    if (searchBedrooms) params.set('quartos', searchBedrooms);
    if (searchMaxPrice) params.set('precoMax', searchMaxPrice);
    navigate(`/imoveis${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const sectionOrder =
    siteConfig.sectionOrder && siteConfig.sectionOrder.length > 0
      ? siteConfig.sectionOrder
      : DEFAULT_SECTION_ORDER;
  const hiddenSet = new Set(siteConfig.hiddenSections || []);

  const galleryImages = useMemo(() => {
    const dynamicCovers = properties
      .map((p) => p.coverImage)
      .filter((img): img is string => Boolean(img));
    const curated = [
      ASSET_IMAGES.hero,
      ASSET_IMAGES.mcmv,
      ASSET_IMAGES.living,
      ASSET_IMAGES.terrace,
    ];
    return Array.from(new Set([...dynamicCovers, ...curated])).slice(0, 4);
  }, [properties]);

  const currentHighlight =
    INSTAGRAM_HIGHLIGHTS.find((h) => h.key === activeHighlight) || INSTAGRAM_HIGHLIGHTS[0];

  const renderSection = (key: string) => {
    if (hiddenSet.has(key)) return null;

    switch (key) {
      case 'hero':
        return (
          <div key="hero">
            <section className="relative min-h-[90vh] bg-[#0D1014] text-white flex items-end overflow-hidden">
              <SubtleParallax offset={24} className="absolute inset-0">
                <SmartImage
                  src={siteConfig.heroImageUrl || ASSET_IMAGES.hero}
                  alt={`Arquitetura residencial — ${siteConfig.brokerName}`}
                  className="w-full h-full object-cover object-center scale-[1.04]"
                />
              </SubtleParallax>
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D1014] via-[#0D1014]/55 to-[#0D1014]/35" />

              {/* Subtle US-agency ambient spotlight radial */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 left-1/4 w-[620px] h-[620px] rounded-full opacity-25 blur-3xl"
                style={{
                  background: 'radial-gradient(circle, rgba(212,180,131,0.35) 0%, transparent 70%)',
                }}
              />

              <div className="relative z-10 max-w-[1320px] w-full mx-auto px-5 sm:px-8 pt-32 pb-16 md:pb-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
                  <div className="lg:col-span-8 space-y-6">
                    <p className="text-xs sm:text-sm font-medium tracking-[0.2em] uppercase text-[#D4B483]">
                      {siteConfig.roleTitle} · {siteConfig.username}
                    </p>

                    <h1 className="font-display text-[clamp(2.6rem,5.4vw,4.65rem)] leading-[1.03] font-semibold tracking-tight max-w-3xl">
                      <SplitRevealText text={siteConfig.headline} />
                    </h1>

                    <p className="text-base sm:text-lg text-white/80 max-w-2xl leading-relaxed font-normal">
                      {siteConfig.subheadline}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <MagneticWrap strength={0.18}>
                        <Link
                          to="/imoveis"
                          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-white text-[#14181F] text-sm font-semibold hover:bg-[#F3F2EE] shadow-lg shadow-black/20 transition-all whitespace-nowrap shrink-0"
                        >
                          Explorar imóveis
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </MagneticWrap>

                      <MagneticWrap strength={0.18}>
                        <a
                          href={whatsappDirect}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#126149] text-white text-sm font-semibold hover:bg-[#0E4D3A] shadow-lg shadow-[#126149]/30 transition-all whitespace-nowrap shrink-0"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Falar no WhatsApp
                        </a>
                      </MagneticWrap>
                    </div>
                  </div>

                  <div className="lg:col-span-4 lg:border-l lg:border-white/15 lg:pl-8 space-y-2 text-sm text-white/75">
                    <p className="font-medium text-white">{siteConfig.brokerName}</p>
                    <p>{siteConfig.specialty}</p>
                    <p className="font-mono text-xs text-[#D4B483] tabular-nums pt-1">
                      {siteConfig.whatsappDisplay}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <EditorialMarquee
              items={[
                siteConfig.brokerName,
                'Coordenador Imobiliário na Swell',
                'Minha Casa Minha Vida',
                'Consórcio Imobiliário',
                'Atendimento Consultivo',
                'Sua conquista começa com uma conversa',
              ]}
            />
          </div>
        );

      case 'search':
        return (
          <section key="search" className="bg-[#FAFAF8] border-b border-black/8">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-8 md:py-10">
              <BorderBeamCard className="rounded-3xl bg-black/8">
                <form
                  onSubmit={handleSearchSubmit}
                  className="bg-white rounded-3xl p-5 sm:p-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end"
                >
                  <div className="lg:col-span-3">
                    <label
                      htmlFor="home-search-q"
                      className="block text-xs font-medium text-[#525866] mb-1.5"
                    >
                      Bairro, cidade ou empreendimento
                    </label>
                    <div className="relative">
                      <Search className="w-4 h-4 text-[#525866] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="home-search-q"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Ex: Jacarepaguá, Barra..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FAFAF8] border border-black/10 text-sm text-[#14181F] focus:outline-none focus:border-[#9A7B4F]"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-2">
                    <label
                      htmlFor="home-search-cat"
                      className="block text-xs font-medium text-[#525866] mb-1.5"
                    >
                      Modalidade
                    </label>
                    <select
                      id="home-search-cat"
                      value={searchCategory}
                      onChange={(e) => setSearchCategory(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-full bg-[#FAFAF8] border border-black/10 text-sm text-[#14181F] focus:outline-none focus:border-[#9A7B4F]"
                    >
                      <option value="">Todas</option>
                      <option value="MCMV">Minha Casa Minha Vida</option>
                      <option value="Consórcio">Consórcio</option>
                      <option value="Lançamento">Lançamento</option>
                      <option value="Pronto">Pronto para morar</option>
                      <option value="Alto Padrão">Alto Padrão</option>
                    </select>
                  </div>

                  <div className="lg:col-span-2">
                    <label
                      htmlFor="home-search-type"
                      className="block text-xs font-medium text-[#525866] mb-1.5"
                    >
                      Tipologia
                    </label>
                    <select
                      id="home-search-type"
                      value={searchType}
                      onChange={(e) => setSearchType(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-full bg-[#FAFAF8] border border-black/10 text-sm text-[#14181F] focus:outline-none focus:border-[#9A7B4F]"
                    >
                      <option value="">Todos os tipos</option>
                      <option value="Apartamento">Apartamento</option>
                      <option value="Casa">Casa</option>
                      <option value="Cobertura">Cobertura</option>
                      <option value="Terreno">Terreno</option>
                      <option value="Comercial">Comercial</option>
                    </select>
                  </div>

                  <div className="lg:col-span-2">
                    <label
                      htmlFor="home-search-beds"
                      className="block text-xs font-medium text-[#525866] mb-1.5"
                    >
                      Quartos
                    </label>
                    <select
                      id="home-search-beds"
                      value={searchBedrooms}
                      onChange={(e) => setSearchBedrooms(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-full bg-[#FAFAF8] border border-black/10 text-sm text-[#14181F] focus:outline-none focus:border-[#9A7B4F]"
                    >
                      <option value="">Indiferente</option>
                      <option value="1">1+ quarto</option>
                      <option value="2">2+ quartos</option>
                      <option value="3">3+ quartos</option>
                      <option value="4">4+ quartos</option>
                    </select>
                  </div>

                  <div className="lg:col-span-2">
                    <label
                      htmlFor="home-search-price"
                      className="block text-xs font-medium text-[#525866] mb-1.5"
                    >
                      Valor máximo
                    </label>
                    <select
                      id="home-search-price"
                      value={searchMaxPrice}
                      onChange={(e) => setSearchMaxPrice(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-full bg-[#FAFAF8] border border-black/10 text-sm text-[#14181F] focus:outline-none focus:border-[#9A7B4F]"
                    >
                      <option value="">Sem limite</option>
                      <option value="280000">Até R$ 280 mil</option>
                      <option value="400000">Até R$ 400 mil</option>
                      <option value="650000">Até R$ 650 mil</option>
                      <option value="1000000">Até R$ 1 milhão</option>
                    </select>
                  </div>

                  <div className="lg:col-span-1">
                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-full bg-[#14181F] text-white text-sm font-semibold hover:bg-[#9A7B4F] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Buscar
                    </button>
                  </div>
                </form>
              </BorderBeamCard>
            </div>
          </section>
        );

      case 'featured':
        return (
          <ArchitecturalSection key="featured" className="py-20 md:py-28 bg-[#FAFAF8]">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <BlurTextReveal className="space-y-3 max-w-2xl">
                  <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7B4F]">
                    Seleção Curada
                  </p>
                  <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#14181F] leading-tight">
                    Empreendimentos em destaque
                  </h2>
                </BlurTextReveal>
                <Link
                  to="/imoveis"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/12 bg-white text-sm font-semibold text-[#14181F] hover:border-[#9A7B4F] hover:text-[#9A7B4F] transition-colors whitespace-nowrap shrink-0"
                >
                  Ver vitrine completa
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {loadingContent ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-[420px] rounded-2xl bg-[#F3F2EE] border border-black/8 animate-pulse"
                    />
                  ))}
                </div>
              ) : featuredProperties.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {featuredProperties.map((prop) => (
                    <PropertyCard key={prop.id} property={prop} />
                  ))}
                </div>
              ) : (
                <SpotlightCard
                  spotlightColor="rgba(154, 123, 79, 0.1)"
                  className="bg-white rounded-3xl border border-black/10 p-10 md:p-14"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-8 space-y-3">
                      <div className="flex items-center gap-2.5 text-[#9A7B4F]">
                        <Building2 className="w-5 h-5" />
                        <span className="text-xs font-semibold tracking-[0.16em] uppercase">
                          Curadoria Sob Medida
                        </span>
                      </div>
                      <h3 className="font-display text-3xl font-semibold text-[#14181F]">
                        Portfólio atualizado diretamente pelo atendimento consultivo
                      </h3>
                      <p className="text-sm sm:text-base text-[#525866] leading-relaxed max-w-2xl">
                        Os empreendimentos publicados são gerenciados em tempo real. Enquanto novas
                        unidades são cadastradas na vitrine, você pode solicitar agora mesmo opções
                        exclusivas da Swell no Minha Casa Minha Vida ou via consórcio imobiliário.
                      </p>
                    </div>
                    <div className="lg:col-span-4 flex lg:justify-end">
                      <MagneticWrap strength={0.18}>
                        <a
                          href={whatsappDirect}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#126149] text-white text-sm font-semibold hover:bg-[#0E4D3A] transition-colors whitespace-nowrap"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Consultar oportunidades
                        </a>
                      </MagneticWrap>
                    </div>
                  </div>
                </SpotlightCard>
              )}
            </div>
          </ArchitecturalSection>
        );

      case 'launches':
        if (launchProperties.length === 0) return null;
        return (
          <ArchitecturalSection key="launches" className="py-20 bg-[#F3F2EE] border-y border-black/8">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <BlurTextReveal className="space-y-3">
                  <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7B4F]">
                    Condições de Lançamento
                  </p>
                  <h2 className="font-display text-4xl font-semibold text-[#14181F]">
                    Lançamentos selecionados
                  </h2>
                </BlurTextReveal>
                <Link
                  to="/imoveis?categoria=Lançamento"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/12 bg-white text-sm font-semibold text-[#14181F] hover:border-[#9A7B4F] transition-colors"
                >
                  Explorar lançamentos
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {launchProperties.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            </div>
          </ArchitecturalSection>
        );

      case 'opportunities':
        return (
          <ArchitecturalSection key="opportunities" className="py-20 md:py-28 bg-[#0D1014] text-white">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                <BlurTextReveal className="lg:col-span-5 space-y-4">
                  <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#D4B483]">
                    Frentes de Especialidade
                  </p>
                  <h2 className="font-display text-4xl sm:text-5xl font-semibold leading-tight">
                    Dois caminhos inteligentes para conquistar seu imóvel
                  </h2>
                  <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                    Cada cliente tem um momento financeiro distinto. Alinhamos seu perfil de renda,
                    FGTS e objetivo patrimonial para escolher a estratégia mais vantajosa.
                  </p>
                </BlurTextReveal>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <SpotlightCard
                    spotlightColor="rgba(212, 180, 131, 0.18)"
                    className="p-8 rounded-3xl bg-white/4 border border-white/12 flex flex-col justify-between"
                  >
                    <div className="space-y-5 flex flex-col justify-between h-full">
                      <div className="space-y-3">
                        <span className="font-mono text-xs text-[#D4B483]">01 / HABITAÇÃO</span>
                        <h3 className="font-display text-3xl font-semibold">
                          Minha Casa Minha Vida
                        </h3>
                        <p className="text-sm text-white/70 leading-relaxed">
                          Subsídios governamentais, taxas de juros reduzidas e possibilidade de usar
                          seu FGTS na entrada para sair do aluguel com parcelas que cabem no
                          orçamento.
                        </p>
                      </div>
                      <ul className="space-y-2 text-xs text-white/80 pt-2">
                        <li className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#34A87E]" />
                          Simulação personalizada de renda e subsídio
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#34A87E]" />
                          Entrada facilitada direto com a construtora
                        </li>
                      </ul>
                      <div className="pt-2">
                        <Link
                          to="/imoveis?categoria=MCMV"
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-[#D4B483] hover:text-[#14181F] text-xs font-semibold text-white transition-colors"
                        >
                          Ver opções MCMV
                          <ArrowUpRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </SpotlightCard>

                  <SpotlightCard
                    spotlightColor="rgba(52, 168, 126, 0.18)"
                    className="p-8 rounded-3xl bg-white/4 border border-white/12 flex flex-col justify-between"
                  >
                    <div className="space-y-5 flex flex-col justify-between h-full">
                      <div className="space-y-3">
                        <span className="font-mono text-xs text-[#D4B483]">02 / PLANEJAMENTO</span>
                        <h3 className="font-display text-3xl font-semibold">
                          Consórcio Imobiliário
                        </h3>
                        <p className="text-sm text-white/70 leading-relaxed">
                          Compra planejada sem juros bancários, com poder de negociação à vista na
                          contemplação para aquisição de residência, terreno ou investimento.
                        </p>
                      </div>
                      <ul className="space-y-2 text-xs text-white/80 pt-2">
                        <li className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#34A87E]" />
                          Estratégias de lance e uso do FGTS
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#34A87E]" />
                          Construção sólida de patrimônio sem juros
                        </li>
                      </ul>
                      <div className="pt-2">
                        <Link
                          to="/imoveis?categoria=Consórcio"
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-[#34A87E] hover:text-white text-xs font-semibold text-white transition-colors"
                        >
                          Explorar via Consórcio
                          <ArrowUpRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </SpotlightCard>
                </div>
              </div>
            </div>
          </ArchitecturalSection>
        );

      case 'about':
        return (
          <ArchitecturalSection key="about" id="sobre" className="py-20 md:py-28 bg-[#FAFAF8]">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-5">
                  <ArchitecturalMaskReveal className="w-full rounded-3xl bg-[#F3F2EE] border border-black/8 shadow-sm">
                    <SmartImage
                      src={
                        !siteConfig.portraitImageUrl ||
                        siteConfig.portraitImageUrl.includes('marcelo_arouca_portrait_')
                          ? ASSET_IMAGES.portrait
                          : siteConfig.portraitImageUrl
                      }
                      alt={`${siteConfig.brokerName} — ${siteConfig.brokerTitle}`}
                      className="w-full h-auto block object-contain"
                    />
                  </ArchitecturalMaskReveal>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-center space-y-6 lg:pl-6">
                  <BlurTextReveal className="space-y-2">
                    <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7B4F]">
                      {siteConfig.roleTitle}
                    </p>
                    <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#14181F]">
                      {siteConfig.brokerName}
                    </h2>
                    <p className="text-sm font-medium text-[#525866]">
                      {siteConfig.brokerTitle} · {siteConfig.specialty}
                    </p>
                  </BlurTextReveal>

                  <p className="text-base sm:text-lg text-[#14181F]/85 leading-relaxed">
                    {siteConfig.bio}
                  </p>

                  <blockquote className="py-4 border-y border-black/10 font-display italic text-2xl text-[#14181F]">
                    “{siteConfig.headline}”
                  </blockquote>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <MagneticWrap strength={0.18}>
                      <a
                        href={whatsappDirect}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#126149] text-white text-sm font-semibold hover:bg-[#0E4D3A] transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Conversar com Marcelo
                      </a>
                    </MagneticWrap>

                    {siteConfig.instagramUrl && (
                      <MagneticWrap strength={0.18}>
                        <a
                          href={siteConfig.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-black/15 bg-white text-sm font-semibold text-[#14181F] hover:border-black/40 transition-colors"
                        >
                          <Instagram className="w-4 h-4 text-[#9A7B4F]" />
                          {siteConfig.username}
                        </a>
                      </MagneticWrap>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </ArchitecturalSection>
        );

      case 'highlights':
        return (
          <ArchitecturalSection key="highlights" className="py-20 bg-[#F3F2EE] border-y border-black/8">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className="lg:col-span-5 space-y-4">
                  <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7B4F]">
                    Destaques {siteConfig.username}
                  </p>
                  <h2 className="font-display text-4xl font-semibold text-[#14181F]">
                    Transparência em cada etapa da jornada
                  </h2>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {INSTAGRAM_HIGHLIGHTS.map((item) => {
                      const active = item.key === activeHighlight;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setActiveHighlight(item.key)}
                          className={`px-5 py-2.5 rounded-full text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#14181F] text-white border-[#14181F] shadow-sm'
                              : 'bg-white text-[#14181F] border-black/12 hover:border-black/30'
                          }`}
                        >
                          {item.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentHighlight.key}
                      initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                      transition={{ duration: 0.25 }}
                      className="bg-white rounded-3xl border border-black/10 p-8 sm:p-10 space-y-4"
                    >
                      <div className="flex items-center justify-between gap-4 border-b border-black/8 pb-4">
                        <span className="font-display text-3xl font-semibold text-[#14181F]">
                          {currentHighlight.title}
                        </span>
                        <Sparkles className="w-5 h-5 text-[#9A7B4F]" />
                      </div>
                      <p className="text-sm font-semibold text-[#9A7B4F]">
                        {currentHighlight.subtitle}
                      </p>
                      <p className="text-base text-[#525866] leading-relaxed">
                        {currentHighlight.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </ArchitecturalSection>
        );

      case 'differentials':
        return (
          <ArchitecturalSection key="differentials" className="py-20 md:py-28 bg-[#FAFAF8]">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
              <BlurTextReveal className="max-w-2xl space-y-3 mb-14">
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7B4F]">
                  Método de Atendimento
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#14181F]">
                  Diferenciais de uma assessoria consultiva
                </h2>
              </BlurTextReveal>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {CONSULTATIVE_DIFFERENTIALS.map((item) => (
                  <SpotlightCard
                    key={item.index}
                    spotlightColor="rgba(154, 123, 79, 0.1)"
                    className="bg-white rounded-3xl border border-black/10 p-8 sm:p-10"
                  >
                    <div className="space-y-3">
                      <span className="font-mono text-xs font-medium text-[#9A7B4F]">
                        {item.index}
                      </span>
                      <h3 className="font-display text-2xl font-semibold text-[#14181F]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#525866] leading-relaxed">{item.body}</p>
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </div>
          </ArchitecturalSection>
        );

      case 'regions':
        return (
          <section key="regions" className="relative bg-[#0D1014] text-white overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 relative min-h-[360px] lg:min-h-[520px]">
                <SubtleParallax className="w-full h-full">
                  <SmartImage
                    src={siteConfig.regionImageUrl || ASSET_IMAGES.region}
                    alt="Regiões de atuação no Rio de Janeiro"
                    className="w-full h-full object-cover"
                  />
                </SubtleParallax>
              </div>

              <div className="lg:col-span-6 p-8 sm:p-14 lg:p-20 flex flex-col justify-center space-y-6">
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#D4B483]">
                  Atuação Regional
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-semibold leading-tight">
                  Presença estratégica nas principais regiões do Rio de Janeiro
                </h2>
                <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                  Mapeamento contínuo de empreendimentos com potencial de valorização, mobilidade e
                  infraestrutura completa para moradia ou investimento.
                </p>

                <div className="grid grid-cols-2 gap-4 pt-2 text-sm text-white/85">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#D4B483] shrink-0" />
                    <span>Barra e Recreio</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#D4B483] shrink-0" />
                    <span>Jacarepaguá</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#D4B483] shrink-0" />
                    <span>Zona Norte &amp; Centro</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#D4B483] shrink-0" />
                    <span>Região Metropolitana</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'gallery':
        return (
          <ArchitecturalSection key="gallery" className="py-20 md:py-28 bg-[#FAFAF8]">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
              <BlurTextReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                <div>
                  <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7B4F] mb-2">
                    Olhar Arquitetônico
                  </p>
                  <h2 className="font-display text-4xl font-semibold text-[#14181F]">
                    Ambientes e estilos construtivos
                  </h2>
                </div>
              </BlurTextReveal>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {galleryImages.map((img, i) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setLightboxSrc(img)}
                    className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#14181F] text-left cursor-pointer"
                  >
                    <SmartImage
                      src={img}
                      alt={`Galeria arquitetônica ${i + 1}`}
                      className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          </ArchitecturalSection>
        );

      case 'testimonials':
        if (testimonials.length === 0) return null;
        return (
          <ArchitecturalSection key="testimonials" className="py-20 bg-[#F3F2EE] border-t border-black/8">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
              <div className="max-w-2xl mb-12 space-y-2">
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7B4F]">
                  Histórias Reais
                </p>
                <h2 className="font-display text-4xl font-semibold text-[#14181F]">
                  Depoimentos de clientes atendidos
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {testimonials.map((t) => (
                  <blockquote
                    key={t.id}
                    className="bg-white rounded-3xl border border-black/10 p-8 flex flex-col justify-between space-y-6"
                  >
                    <p className="text-sm sm:text-base text-[#14181F]/85 leading-relaxed">
                      “{t.quote}”
                    </p>
                    <footer className="pt-4 border-t border-black/8">
                      <p className="font-semibold text-sm text-[#14181F]">{t.clientName}</p>
                      <p className="text-xs text-[#525866]">
                        {t.roleOrContext}
                        {t.propertyCategory ? ` · ${t.propertyCategory}` : ''}
                      </p>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </ArchitecturalSection>
        );

      case 'cta_contact':
        return (
          <ArchitecturalSection key="cta_contact" id="contato" className="py-20 md:py-28 bg-white border-t border-black/8">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                <div className="lg:col-span-5 space-y-5">
                  <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7B4F]">
                    Atendimento Personalizado
                  </p>
                  <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#14181F] leading-tight">
                    Vamos conversar sobre a sua próxima conquista?
                  </h2>
                  <p className="text-sm sm:text-base text-[#525866] leading-relaxed">
                    Preencha os dados ao lado para receber uma simulação clara ou falar diretamente
                    com {siteConfig.brokerName} sobre Minha Casa Minha Vida, consórcio ou lançamentos
                    na Swell.
                  </p>
                  <div className="pt-2 space-y-2 text-sm text-[#14181F]">
                    <p className="font-medium">{siteConfig.brokerName}</p>
                    <p className="text-[#525866]">{siteConfig.roleTitle}</p>
                    <a
                      href={whatsappDirect}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#126149]/10 text-[#126149] font-semibold hover:bg-[#126149] hover:text-white transition-colors mt-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      {siteConfig.whatsappDisplay}
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-[#FAFAF8] rounded-3xl border border-black/10 p-6 sm:p-10">
                  <LeadCaptureForm source="home-contato" />
                </div>
              </div>
            </div>
          </ArchitecturalSection>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8]">
      <ScrollProgressBar />
      <Header />
      <main className="flex-1">{sectionOrder.map((key) => renderSection(key))}</main>
      <Footer onReplayIntro={onReplayIntro} />

      <AnimatePresence>
        {lightboxSrc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxSrc(null)}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              aria-label="Fechar visualização"
              className="absolute top-5 right-5 p-3 rounded-full bg-white/10 text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={lightboxSrc}
              alt="Visualização ampliada"
              className="max-w-5xl max-h-[85vh] rounded-2xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
