import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Car,
  Check,
  Copy,
  Maximize2,
  MessageCircle,
  Play,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getPublishedPropertyBySlug } from '../lib/firestoreService';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { PropertyCard } from '../components/PropertyCard';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { ScrollProgressBar, SmartImage } from '../components/MotionPrimitives';
import {
  buildWhatsAppLink,
  formatCurrencyBRL,
  isSafeHttpOrAssetUrl,
  type Property,
} from '../types/domain';

export function PropertyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { properties, siteConfig } = useApp();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const localMatch = properties.find((p) => p.slug === slug);
    if (localMatch) {
      setProperty(localMatch);
      setLoading(false);
      return;
    }

    if (slug) {
      getPublishedPropertyBySlug(slug)
        .then((res) => {
          if (active) {
            setProperty(res);
            setLoading(false);
          }
        })
        .catch(() => {
          if (active) setLoading(false);
        });
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [slug, properties]);

  useEffect(() => {
    if (property) {
      document.title = `${property.title} | ${siteConfig.brokerName}`;
    }
  }, [property, siteConfig.brokerName]);

  const images = useMemo(() => {
    if (!property) return [];
    return Array.from(
      new Set([property.coverImage, ...(property.gallery || [])].filter(Boolean)),
    ) as string[];
  }, [property]);

  const related = useMemo(() => {
    if (!property) return [];
    return properties
      .filter((p) => p.id !== property.id && (p.category === property.category || p.city === property.city))
      .slice(0, 3);
  }, [properties, property]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAFAF8]">
        <Header />
        <main className="flex-1 pt-28 pb-20 max-w-[1320px] w-full mx-auto px-5 sm:px-8">
          <div className="h-[460px] rounded-3xl bg-[#F3F2EE] animate-pulse" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAFAF8]">
        <Header />
        <main className="flex-1 pt-32 pb-20 max-w-2xl mx-auto px-5 text-center space-y-5">
          <h1 className="font-display text-4xl font-semibold text-[#14181F]">
            Imóvel não encontrado
          </h1>
          <p className="text-sm text-[#525866]">
            Este empreendimento pode ter sido atualizado ou removido da vitrine pública.
          </p>
          <Link
            to="/imoveis"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#14181F] text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para a vitrine
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const waUrl = buildWhatsAppLink(
    siteConfig.whatsapp,
    `Olá ${siteConfig.brokerName}, gostaria de mais informações sobre o imóvel "${property.title}" (${window.location.href}).`,
  );

  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${property.title} — Confira com ${siteConfig.brokerName}: ${window.location.href}`,
  )}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8]">
      <ScrollProgressBar />
      <Header />

      <main className="flex-1 pt-24 pb-24">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/imoveis"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#525866] hover:text-[#14181F] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Voltar para empreendimentos
            </Link>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-black/12 text-xs font-medium hover:border-black/30 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#126149]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Link copiado' : 'Copiar link'}
              </button>
              <a
                href={waShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-black/12 text-xs font-medium hover:border-black/30"
              >
                <Share2 className="w-3.5 h-3.5" />
                Compartilhar
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b border-black/10 items-end">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex items-center flex-wrap gap-2 text-xs text-[#525866]">
                <span className="font-semibold text-[#9A7B4F]">{property.category}</span>
                <span aria-hidden="true">·</span>
                <span>{property.propertyType}</span>
                <span aria-hidden="true">·</span>
                <span>{property.status}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {property.neighborhood}, {property.city}
                  {property.state ? ` - ${property.state}` : ''}
                </span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#14181F]">
                {property.title}
              </h1>
              {property.subtitle && (
                <p className="text-base text-[#525866] max-w-2xl">{property.subtitle}</p>
              )}
            </div>

            <div className="lg:col-span-4 lg:text-right space-y-2">
              <p className="text-xs uppercase tracking-[0.14em] text-[#525866]">Valor de referência</p>
              <p className="font-mono text-3xl sm:text-4xl font-medium text-[#14181F] tabular-nums">
                {property.price > 0 ? formatCurrencyBRL(property.price) : 'Sob consulta'}
              </p>
            </div>
          </div>

          <div className="py-8 space-y-4">
            <div className="aspect-[16/9] max-h-[580px] w-full rounded-3xl bg-[#14181F] overflow-hidden">
              <SmartImage
                src={images[activeImage]}
                alt={property.title}
                fallbackTitle={property.title}
                className="w-full h-full object-cover"
              />
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`aspect-[4/3] rounded-xl overflow-hidden border-2 cursor-pointer transition-opacity ${
                      idx === activeImage ? 'border-[#9A7B4F] opacity-100' : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <SmartImage src={img} alt={`${property.title} ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-6">
            <div className="lg:col-span-7 space-y-10">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white rounded-2xl border border-black/10 p-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-[#525866]">
                    <Maximize2 className="w-3.5 h-3.5 text-[#9A7B4F]" />
                    <span>Área privativa</span>
                  </div>
                  <p className="font-mono text-lg font-medium tabular-nums">{property.areaSqm} m²</p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-[#525866]">
                    <BedDouble className="w-3.5 h-3.5 text-[#9A7B4F]" />
                    <span>Quartos / Suítes</span>
                  </div>
                  <p className="font-mono text-lg font-medium tabular-nums">
                    {property.bedrooms} {property.suites ? `(${property.suites} suíte)` : ''}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-[#525866]">
                    <Bath className="w-3.5 h-3.5 text-[#9A7B4F]" />
                    <span>Banheiros</span>
                  </div>
                  <p className="font-mono text-lg font-medium tabular-nums">
                    {property.bathrooms ?? 1}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-[#525866]">
                    <Car className="w-3.5 h-3.5 text-[#9A7B4F]" />
                    <span>Vagas</span>
                  </div>
                  <p className="font-mono text-lg font-medium tabular-nums">
                    {property.parkingSpaces ?? 0}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="font-display text-3xl font-semibold text-[#14181F]">
                  Sobre o empreendimento
                </h2>
                <p className="text-base text-[#525866] leading-relaxed whitespace-pre-line">
                  {property.description}
                </p>
              </div>

              {property.features && property.features.length > 0 && (
                <div className="space-y-4">
                  <h2 className="font-display text-3xl font-semibold text-[#14181F]">
                    Diferenciais e lazer
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {property.features.map((feat) => (
                      <div key={feat} className="flex items-center gap-2.5 text-sm text-[#14181F]">
                        <Check className="w-4 h-4 text-[#126149] shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {property.floorPlans && property.floorPlans.length > 0 && (
                <div className="space-y-4">
                  <h2 className="font-display text-3xl font-semibold text-[#14181F]">
                    Plantas disponíveis
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {property.floorPlans.map((planUrl, i) => (
                      <div key={planUrl + i} className="bg-white rounded-2xl border border-black/10 p-3">
                        <SmartImage
                          src={planUrl}
                          alt={`Planta ${i + 1} - ${property.title}`}
                          className="w-full aspect-[4/3] object-contain"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {property.videoUrl && isSafeHttpOrAssetUrl(property.videoUrl) && (
                <div className="bg-white rounded-2xl border border-black/10 p-6 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="font-display text-2xl font-semibold">Apresentação em vídeo</h3>
                      <p className="text-xs text-[#525866]">Assista ao tour detalhado deste imóvel.</p>
                    </div>
                    {!(/\.(mp4|webm|mov)(\?|$)/i.test(property.videoUrl) || property.videoUrl.includes('/videos/')) && (
                      <a
                        href={property.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#14181F] text-white text-xs font-semibold hover:bg-[#9A7B4F] transition-colors shrink-0"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Assistir vídeo
                      </a>
                    )}
                  </div>
                  {(/\.(mp4|webm|mov)(\?|$)/i.test(property.videoUrl) || property.videoUrl.includes('/videos/')) && (
                    <video
                      src={property.videoUrl}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full rounded-xl bg-black max-h-[460px]"
                    />
                  )}
                </div>
              )}
            </div>

            <aside className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-black/10 p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
                <div className="space-y-2 border-b border-black/8 pb-5">
                  <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#9A7B4F]">
                    Atendimento Direto
                  </p>
                  <h2 className="font-display text-3xl font-semibold text-[#14181F]">
                    Solicitar simulação ou visita
                  </h2>
                  <p className="text-xs text-[#525866]">
                    Receba tabela atualizada, condições de financiamento e disponibilidade com{' '}
                    {siteConfig.brokerName}.
                  </p>
                </div>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#126149] text-white text-sm font-semibold hover:bg-[#0E4D3A] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Falar sobre este imóvel no WhatsApp
                </a>

                <LeadCaptureForm
                  source={`imovel:${property.slug}`}
                  propertyId={property.id}
                  propertyTitle={property.title}
                  defaultInterest={
                    property.category === 'MCMV'
                      ? 'Minha Casa Minha Vida'
                      : property.category === 'Consórcio'
                        ? 'Consórcio Imobiliário'
                        : 'Visita ao Imóvel'
                  }
                />
              </div>
            </aside>
          </div>

          {related.length > 0 && (
            <section className="mt-20 pt-14 border-t border-black/10 space-y-8">
              <h2 className="font-display text-3xl font-semibold text-[#14181F]">
                Outras oportunidades selecionadas
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {related.map((item) => (
                  <PropertyCard key={item.id} property={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
