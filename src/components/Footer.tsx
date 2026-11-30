import { Link } from 'react-router-dom';
import { Instagram, MessageCircle, ArrowUpRight, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppLink } from '../types/domain';
import { BrandLogo } from './BrandLogo';

export function Footer({ onReplayIntro }: { onReplayIntro?: () => void }) {
  const { siteConfig } = useApp();
  const whatsappHref = buildWhatsAppLink(
    siteConfig.whatsapp,
    `Olá ${siteConfig.brokerName}, vim pelo seu site oficial e gostaria de conversar.`,
  );

  return (
    <footer className="bg-[#0D1014] text-white/85 border-t border-white/10">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-5">
            <BrandLogo
              variant="light"
              brokerName={siteConfig.brokerName}
              subtitle={siteConfig.brokerTitle}
              size="lg"
            />
            <p className="text-sm text-white/65 max-w-md leading-relaxed">
              {siteConfig.roleTitle} · {siteConfig.specialty}.
            </p>
            <p className="font-display italic text-xl text-[#D4B483]">
              “{siteConfig.headline}”
            </p>
            {siteConfig.creci && (
              <p className="text-xs font-mono text-white/55 pt-1">
                CRECI: {siteConfig.creci}
              </p>
            )}
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-white/45">
              Navegação
            </p>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Início
                </Link>
              </li>
              <li>
                <Link to="/imoveis" className="hover:text-white transition-colors">
                  Empreendimentos
                </Link>
              </li>
              <li>
                <Link to="/imoveis?categoria=MCMV" className="hover:text-white transition-colors">
                  Minha Casa Minha Vida
                </Link>
              </li>
              <li>
                <Link to="/imoveis?categoria=Consórcio" className="hover:text-white transition-colors">
                  Consórcio Imobiliário
                </Link>
              </li>
              <li>
                <Link to="/imoveis?categoria=Lançamento" className="hover:text-white transition-colors">
                  Lançamentos
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-white/45">
              Atendimento Direto
            </p>
            <div className="space-y-2.5 text-sm">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-white hover:text-[#D4B483] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#34A87E]" />
                <span className="tabular-nums">{siteConfig.whatsappDisplay}</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
              </a>

              {siteConfig.instagramUrl && (
                <a
                  href={siteConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-white/75 hover:text-white transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#D4B483]" />
                  <span>{siteConfig.username || '@corretormarceloarouca'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </a>
              )}

              {siteConfig.email && <p className="text-white/65">{siteConfig.email}</p>}
              {siteConfig.address && (
                <p className="text-white/55 text-xs leading-relaxed">{siteConfig.address}</p>
              )}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/50">
          <p>
            © {new Date().getFullYear()} {siteConfig.brokerName} · {siteConfig.brokerTitle}. Dados
            tratados em conformidade com a LGPD.
          </p>
          <div className="flex items-center gap-4">
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/15 text-white/60 hover:text-white hover:border-white/35 transition-colors cursor-pointer"
              >
                <Play className="w-3 h-3" />
                Rever introdução
              </button>
            )}
            <Link
              to="/admin/login"
              className="text-white/40 hover:text-white/80 tracking-[0.16em] uppercase transition-colors"
            >
              PAINEL ADMIN
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
