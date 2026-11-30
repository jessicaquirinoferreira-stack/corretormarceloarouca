import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, MessageCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppLink } from '../types/domain';
import { BrandLogo } from './BrandLogo';
import { MagneticWrap } from './MotionPrimitives';

export function Header() {
  const { siteConfig } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleAnchor = (hash: string) => {
    setMobileOpen(false);
    if (!isHome) {
      navigate(`/${hash}`);
      return;
    }
    const id = hash.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const whatsappHref = buildWhatsAppLink(
    siteConfig.whatsapp,
    `Olá ${siteConfig.brokerName}, gostaria de conversar sobre imóveis.`,
  );

  const solidHeader = !isHome || scrolled || mobileOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
        solidHeader
          ? 'bg-[#FAFAF8]/95 backdrop-blur-md border-b border-black/8 text-[#14181F]'
          : 'bg-gradient-to-b from-[#0D1014]/80 to-transparent text-white'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Exclusive Transparent Vector Logo */}
        <Link
          to="/"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A7B4F] shrink-0"
        >
          <BrandLogo
            variant={solidHeader ? 'dark' : 'light'}
            brokerName={siteConfig.brokerName}
            size="sm"
            showSubtitle={false}
          />
        </Link>

        {/* Zone 2: 5 clean single-line text nav links */}
        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
        >
          <Link
            to="/"
            className="whitespace-nowrap shrink-0 opacity-85 hover:opacity-100 transition-opacity underline-offset-8 hover:underline"
          >
            Início
          </Link>
          <Link
            to="/imoveis"
            className="whitespace-nowrap shrink-0 opacity-85 hover:opacity-100 transition-opacity underline-offset-8 hover:underline"
          >
            Empreendimentos
          </Link>
          <Link
            to="/imoveis?categoria=Lançamento"
            className="whitespace-nowrap shrink-0 opacity-85 hover:opacity-100 transition-opacity underline-offset-8 hover:underline"
          >
            Lançamentos
          </Link>
          <button
            type="button"
            onClick={() => handleAnchor('#sobre')}
            className="whitespace-nowrap shrink-0 opacity-85 hover:opacity-100 transition-opacity underline-offset-8 hover:underline cursor-pointer"
          >
            Sobre
          </button>
          <button
            type="button"
            onClick={() => handleAnchor('#contato')}
            className="whitespace-nowrap shrink-0 opacity-85 hover:opacity-100 transition-opacity underline-offset-8 hover:underline cursor-pointer"
          >
            Contato
          </button>
        </nav>

        {/* Zone 3: 1 primary rounded CTA + mobile drawer trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <MagneticWrap strength={0.18} className="hidden sm:inline-block">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 whitespace-nowrap shrink-0 ${
                solidHeader
                  ? 'bg-[#126149] text-white hover:bg-[#0E4D3A] shadow-sm'
                  : 'bg-white text-[#14181F] hover:bg-[#F3F2EE] shadow-md'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          </MagneticWrap>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2.5 rounded-full min-w-[44px] min-h-[44px] inline-flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-[#FAFAF8] text-[#14181F] border-b border-black/10 px-6 py-6 space-y-4"
          >
            <div className="flex flex-col space-y-3 text-base font-medium">
              <Link to="/" className="py-2 border-b border-black/5">
                Início
              </Link>
              <Link to="/imoveis" className="py-2 border-b border-black/5">
                Empreendimentos
              </Link>
              <Link to="/imoveis?categoria=Lançamento" className="py-2 border-b border-black/5">
                Lançamentos
              </Link>
              <button
                type="button"
                onClick={() => handleAnchor('#sobre')}
                className="py-2 text-left border-b border-black/5"
              >
                Sobre
              </button>
              <button
                type="button"
                onClick={() => handleAnchor('#contato')}
                className="py-2 text-left border-b border-black/5"
              >
                Contato
              </button>
            </div>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#126149] text-white text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              Falar no WhatsApp
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
