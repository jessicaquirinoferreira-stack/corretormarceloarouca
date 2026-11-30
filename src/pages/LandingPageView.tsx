import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, MessageCircle, QrCode, Share2, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../context/AppContext';
import { getPublishedLandingPageBySlug } from '../lib/firestoreService';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { BrandLogo } from '../components/BrandLogo';
import { SmartImage, SplitRevealText } from '../components/MotionPrimitives';
import {
  ASSET_IMAGES,
  buildWhatsAppLink,
  type LandingPage,
  type LandingTemplate,
} from '../types/domain';

const TEMPLATE_STYLES: Record<
  LandingTemplate,
  { bg: string; surface: string; accent: string; dark: boolean }
> = {
  Luxo: {
    bg: 'bg-[#0D1014] text-white',
    surface: 'bg-white/5 border-white/15',
    accent: 'text-[#D4B483]',
    dark: true,
  },
  Moderno: {
    bg: 'bg-[#FAFAF8] text-[#14181F]',
    surface: 'bg-white border-black/10',
    accent: 'text-[#9A7B4F]',
    dark: false,
  },
  Lançamento: {
    bg: 'bg-[#10161D] text-white',
    surface: 'bg-white/5 border-white/15',
    accent: 'text-[#D4B483]',
    dark: true,
  },
  Familiar: {
    bg: 'bg-[#F5F4F0] text-[#14181F]',
    surface: 'bg-white border-black/10',
    accent: 'text-[#126149]',
    dark: false,
  },
  Investimento: {
    bg: 'bg-[#0E1318] text-white',
    surface: 'bg-white/5 border-white/15',
    accent: 'text-[#34A87E]',
    dark: true,
  },
  Comercial: {
    bg: 'bg-white text-[#14181F]',
    surface: 'bg-[#FAFAF8] border-black/10',
    accent: 'text-[#14181F]',
    dark: false,
  },
};

export function LandingPageView() {
  const { slug } = useParams<{ slug: string }>();
  const { siteConfig } = useApp();
  const [lp, setLp] = useState<LandingPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    let active = true;
    getPublishedLandingPageBySlug(slug)
      .then((res) => {
        if (active) {
          setLp(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (lp) {
      document.title = lp.seoTitle || `${lp.title} | ${siteConfig.brokerName}`;
    }
  }, [lp, siteConfig.brokerName]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D1014] text-white flex items-center justify-center">
        <p className="text-sm text-white/60">Carregando apresentação...</p>
      </div>
    );
  }

  if (!lp) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] text-[#14181F] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="font-display text-4xl font-semibold">Página não encontrada</h1>
        <p className="text-sm text-[#525866]">
          Esta campanha pode ter sido encerrada ou ainda não foi publicada.
        </p>
        <Link to="/" className="px-7 py-3 rounded-full bg-[#14181F] text-white text-sm font-semibold">
          Ir para o site principal
        </Link>
      </div>
    );
  }

  const theme = TEMPLATE_STYLES[lp.template] || TEMPLATE_STYLES.Luxo;
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const waHref = buildWhatsAppLink(
    siteConfig.whatsapp,
    `Olá ${siteConfig.brokerName}, vim pela campanha "${lp.title}" e gostaria de saber mais.`,
  );

  return (
    <div className={`min-h-screen ${theme.bg}`}>
      <header className="border-b border-current/10">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/">
            <BrandLogo
              variant={theme.dark ? 'light' : 'dark'}
              brokerName={siteConfig.brokerName}
              size="sm"
              showSubtitle={false}
            />
          </Link>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowQr(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-current/20 text-xs font-medium cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              QR Code
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#126149] text-white text-xs font-semibold hover:bg-[#0E4D3A]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-[1240px] mx-auto px-5 sm:px-8 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <p className={`text-xs font-semibold tracking-[0.18em] uppercase ${theme.accent}`}>
                {lp.template} · {siteConfig.roleTitle}
              </p>
              <h1 className="font-display text-4xl sm:text-6xl font-semibold leading-[1.06]">
                <SplitRevealText text={lp.headline} />
              </h1>
              {lp.subheadline && (
                <p className="text-base sm:text-lg opacity-80 leading-relaxed max-w-2xl">
                  {lp.subheadline}
                </p>
              )}
            </div>

            <div className="aspect-[16/9] rounded-3xl overflow-hidden bg-[#14181F]">
              <SmartImage
                src={lp.heroImage || ASSET_IMAGES.hero}
                alt={lp.title}
                fallbackTitle={lp.title}
                className="w-full h-full object-cover"
              />
            </div>

            {lp.benefits && lp.benefits.length > 0 && (
              <div className="space-y-4 pt-2">
                <h2 className="font-display text-2xl font-semibold">Destaques desta oportunidade</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {lp.benefits.map((b) => (
                    <div key={b} className="flex items-start gap-2.5 text-sm">
                      <Check className="w-4 h-4 text-[#34A87E] shrink-0 mt-0.5" />
                      <span className="opacity-90">{b}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className={`rounded-3xl border p-6 sm:p-8 space-y-6 ${theme.surface}`}>
              <div className="space-y-2">
                <p className={`text-xs font-semibold tracking-[0.16em] uppercase ${theme.accent}`}>
                  Atendimento Consultivo
                </p>
                <h2 className="font-display text-3xl font-semibold">{lp.ctaText}</h2>
                <p className="text-xs opacity-70">
                  Preencha seus dados para receber condições, plantas e simulação personalizada.
                </p>
              </div>

              <LeadCaptureForm
                source={`lp:${lp.slug}`}
                propertyId={lp.propertyId}
                darkSurface={theme.dark}
              />

              <div className="pt-4 border-t border-current/10 flex items-center justify-between text-xs opacity-70">
                <span>{siteConfig.brokerName}</span>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${lp.title}: ${currentUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Compartilhar
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>

      {showQr && (
        <div
          onClick={() => setShowQr(false)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-[#14181F] rounded-3xl p-8 max-w-sm w-full text-center space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setShowQr(false)}
              aria-label="Fechar QR Code"
              className="absolute top-3 right-3 p-2 rounded-full text-[#525866] hover:text-[#14181F] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display text-2xl font-semibold">{lp.title}</h3>
            <div className="flex justify-center py-2">
              <QRCodeSVG value={currentUrl} size={180} />
            </div>
            <p className="text-xs text-[#525866] break-all">{currentUrl}</p>
          </div>
        </div>
      )}
    </div>
  );
}
