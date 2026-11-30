import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2, MessageCircle, Search, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { PropertyCard } from '../components/PropertyCard';
import { ScrollProgressBar } from '../components/MotionPrimitives';
import { buildWhatsAppLink } from '../types/domain';

export function PropertiesPage() {
  const { properties, loadingContent, siteConfig } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [categoria, setCategoria] = useState(searchParams.get('categoria') || '');
  const [tipo, setTipo] = useState(searchParams.get('tipo') || '');
  const [quartos, setQuartos] = useState(searchParams.get('quartos') || '');
  const [suites, setSuites] = useState(searchParams.get('suites') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [precoMax, setPrecoMax] = useState(searchParams.get('precoMax') || '');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  useEffect(() => {
    setCategoria(searchParams.get('categoria') || '');
    setQ(searchParams.get('q') || '');
    setTipo(searchParams.get('tipo') || '');
    setQuartos(searchParams.get('quartos') || '');
    setPrecoMax(searchParams.get('precoMax') || '');
  }, [searchParams]);

  const filtered = useMemo(() => {
    const queryLower = q.trim().toLowerCase();
    const minBeds = quartos ? Number(quartos) : 0;
    const minSuites = suites ? Number(suites) : 0;
    const maxP = precoMax ? Number(precoMax) : Infinity;

    const result = properties.filter((item) => {
      if (queryLower) {
        const hay = `${item.title} ${item.neighborhood} ${item.city} ${item.subtitle || ''} ${item.description}`.toLowerCase();
        if (!hay.includes(queryLower)) return false;
      }
      if (categoria && item.category !== categoria) return false;
      if (tipo && item.propertyType !== tipo) return false;
      if (status && item.status !== status) return false;
      if (minBeds > 0 && item.bedrooms < minBeds) return false;
      if (minSuites > 0 && (item.suites || 0) < minSuites) return false;
      if (maxP < Infinity && item.price > maxP) return false;
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...result].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price_desc') {
      return [...result].sort((a, b) => b.price - a.price);
    }
    return result;
  }, [properties, q, categoria, tipo, status, quartos, suites, precoMax, sortBy]);

  const clearFilters = () => {
    setQ('');
    setCategoria('');
    setTipo('');
    setQuartos('');
    setSuites('');
    setStatus('');
    setPrecoMax('');
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(q || categoria || tipo || quartos || suites || status || precoMax);
  const whatsappUrl = buildWhatsAppLink(
    siteConfig.whatsapp,
    `Olá ${siteConfig.brokerName}, estou buscando um imóvel e gostaria de receber opções personalizadas.`,
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8]">
      <ScrollProgressBar />
      <Header />

      <main className="flex-1 pt-24 pb-20">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="pb-10 border-b border-black/10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7B4F]">
                Vitrine Imobiliária
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#14181F]">
                {categoria ? `Empreendimentos · ${categoria}` : 'Empreendimentos & Imóveis'}
              </h1>
              <p className="text-sm text-[#525866] max-w-2xl">
                Opções selecionadas para moradia ou investimento com assessoria consultiva em Minha
                Casa Minha Vida, lançamentos Swell e consórcio imobiliário.
              </p>
            </div>

            <div className="text-xs font-mono text-[#525866] tabular-nums">
              {filtered.length} {filtered.length === 1 ? 'imóvel disponível' : 'imóveis disponíveis'}
            </div>
          </div>

          <div className="py-6 border-b border-black/8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-[#525866] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Buscar por nome, bairro ou cidade..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-black/12 text-sm focus:outline-none focus:border-[#9A7B4F]"
                />
              </div>

              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                aria-label="Filtrar por modalidade"
                className="px-4 py-2.5 rounded-full bg-white border border-black/12 text-sm focus:outline-none focus:border-[#9A7B4F]"
              >
                <option value="">Todas as modalidades</option>
                <option value="MCMV">Minha Casa Minha Vida</option>
                <option value="Lançamento">Lançamento</option>
                <option value="Consórcio">Consórcio</option>
                <option value="Pronto">Pronto</option>
                <option value="Alto Padrão">Alto Padrão</option>
              </select>

              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                aria-label="Filtrar por tipo"
                className="px-4 py-2.5 rounded-full bg-white border border-black/12 text-sm focus:outline-none focus:border-[#9A7B4F]"
              >
                <option value="">Todos os tipos</option>
                <option value="Apartamento">Apartamento</option>
                <option value="Casa">Casa</option>
                <option value="Cobertura">Cobertura</option>
                <option value="Terreno">Terreno</option>
                <option value="Comercial">Comercial</option>
              </select>

              <select
                value={quartos}
                onChange={(e) => setQuartos(e.target.value)}
                aria-label="Filtrar por quartos"
                className="px-4 py-2.5 rounded-full bg-white border border-black/12 text-sm focus:outline-none focus:border-[#9A7B4F]"
              >
                <option value="">Quartos: Todos</option>
                <option value="1">1+ quarto</option>
                <option value="2">2+ quartos</option>
                <option value="3">3+ quartos</option>
                <option value="4">4+ quartos</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'price_asc' | 'price_desc')}
                aria-label="Ordenar resultados"
                className="px-4 py-2.5 rounded-full bg-white border border-black/12 text-sm focus:outline-none focus:border-[#9A7B4F]"
              >
                <option value="featured">Destaques primeiro</option>
                <option value="price_asc">Menor valor</option>
                <option value="price_desc">Maior valor</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-[#525866] font-medium">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Refinar:
                </span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-black/10 text-xs"
                >
                  <option value="">Situação: Todas</option>
                  <option value="Lançamento">Lançamento</option>
                  <option value="Em Obras">Em Obras</option>
                  <option value="Pronto para Morar">Pronto para Morar</option>
                  <option value="Oportunidade">Oportunidade</option>
                </select>
                <select
                  value={suites}
                  onChange={(e) => setSuites(e.target.value)}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-black/10 text-xs"
                >
                  <option value="">Suítes: Todas</option>
                  <option value="1">1+ suíte</option>
                  <option value="2">2+ suítes</option>
                </select>
                <select
                  value={precoMax}
                  onChange={(e) => setPrecoMax(e.target.value)}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-black/10 text-xs"
                >
                  <option value="">Valor máximo: Todos</option>
                  <option value="280000">Até R$ 280 mil</option>
                  <option value="400000">Até R$ 400 mil</option>
                  <option value="650000">Até R$ 650 mil</option>
                  <option value="1000000">Até R$ 1 milhão</option>
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white border border-[#9A7B4F]/40 text-[#9A7B4F] font-semibold hover:bg-[#9A7B4F] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Limpar filtros
                </button>
              )}
            </div>
          </div>

          <div className="pt-10">
            {loadingContent ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-[420px] rounded-2xl bg-[#F3F2EE] border border-black/8 animate-pulse" />
                ))}
              </div>
            ) : filtered.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filtered.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-black/10 p-12 text-center max-w-2xl mx-auto space-y-4">
                <Building2 className="w-8 h-8 text-[#9A7B4F] mx-auto" />
                <h2 className="font-display text-3xl font-semibold text-[#14181F]">
                  {hasActiveFilters
                    ? 'Nenhum imóvel encontrado com esses filtros'
                    : 'Vitrine em atualização'}
                </h2>
                <p className="text-sm text-[#525866] leading-relaxed">
                  {hasActiveFilters
                    ? 'Ajuste os critérios de busca ou fale diretamente com Marcelo Arouca para receber oportunidades fora do catálogo público.'
                    : 'Novos empreendimentos estão sendo cadastrados. Fale diretamente pelo WhatsApp para receber opções exclusivas para seu perfil.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="px-6 py-2.5 rounded-full border border-black/15 text-xs font-semibold hover:border-black/35 cursor-pointer"
                    >
                      Limpar filtros
                    </button>
                  )}
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#126149] text-white text-xs font-semibold hover:bg-[#0E4D3A]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Solicitar opções no WhatsApp
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
