import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { formatCurrencyBRL, type Property } from '../types/domain';
import { SmartImage, SpotlightCard } from './MotionPrimitives';

export function PropertyCard({ property }: { property: Property }) {
  const detailsUrl = `/imovel/${property.slug}`;

  return (
    <SpotlightCard
      spotlightColor="rgba(154, 123, 79, 0.12)"
      className="bg-white border border-black/8 rounded-2xl transition-all duration-300 hover:border-black/20 hover:-translate-y-1 flex flex-col h-full"
    >
      <article className="flex flex-col h-full">
        <Link to={detailsUrl} className="block relative aspect-[4/3] overflow-hidden bg-[#14181F]">
          <SmartImage
            src={property.coverImage}
            alt={property.title}
            fallbackTitle={property.title}
            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1014]/70 via-transparent to-transparent opacity-85" />
          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
            <span className="text-xs tracking-wide font-medium text-white/90">
              {property.status}
            </span>
            <span className="font-mono text-sm font-medium tabular-nums">
              {property.price > 0 ? formatCurrencyBRL(property.price) : 'Sob consulta'}
            </span>
          </div>
        </Link>

        <div className="p-6 flex flex-col flex-1 justify-between gap-5">
          <div>
            <div className="flex items-center flex-wrap gap-2 text-xs text-[#525866] mb-2">
              <span className="font-medium text-[#9A7B4F]">{property.category}</span>
              <span aria-hidden="true">·</span>
              <span>{property.propertyType}</span>
              <span aria-hidden="true">·</span>
              <span>
                {property.neighborhood}, {property.city}
              </span>
            </div>

            <Link to={detailsUrl} className="block group-hover:text-[#9A7B4F] transition-colors">
              <h3 className="font-display text-2xl font-semibold text-[#14181F] leading-snug mb-2">
                {property.title}
              </h3>
            </Link>

            {property.subtitle && (
              <p className="text-sm text-[#525866] line-clamp-2 leading-relaxed">
                {property.subtitle}
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-black/8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs font-mono text-[#525866] tabular-nums">
              <span>{property.areaSqm} m²</span>
              <span aria-hidden="true">·</span>
              <span>
                {property.bedrooms} {property.bedrooms === 1 ? 'quarto' : 'quartos'}
              </span>
              {typeof property.suites === 'number' && property.suites > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {property.suites} {property.suites === 1 ? 'suíte' : 'suítes'}
                  </span>
                </>
              )}
            </div>

            <Link
              to={detailsUrl}
              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-[#FAFAF8] border border-black/10 text-xs font-semibold text-[#14181F] hover:bg-[#14181F] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Detalhes
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </article>
    </SpotlightCard>
  );
}
