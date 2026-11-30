import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  brokerName?: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
}

/**
 * Exclusive transparent-background vector logo for Marcelo Arouca.
 * Designed for razor-sharp legibility on both light and dark surfaces.
 */
export function BrandLogo({
  variant = 'dark',
  brokerName = 'Marcelo Arouca',
  subtitle = 'CORRETOR IMOBILIÁRIO',
  size = 'md',
  showSubtitle = true,
}: BrandLogoProps) {
  const isLightOnDark = variant === 'light';
  const primaryText = isLightOnDark ? '#FFFFFF' : '#14181F';
  const accentColor = isLightOnDark ? '#D4B483' : '#9A7B4F';
  const secondaryText = isLightOnDark ? 'rgba(255,255,255,0.72)' : '#525866';

  const iconSize = size === 'sm' ? 30 : size === 'lg' ? 44 : 36;
  const titleClass =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
        ? 'text-2xl sm:text-3xl'
        : 'text-xl sm:text-[22px]';

  return (
    <span
      className="inline-flex items-center gap-3 select-none bg-transparent shrink-0"
      style={{ background: 'transparent' }}
    >
      {/* Pure transparent architectural monogram + roofline emblem */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Architectural cantilevered gable roofline */}
        <path
          d="M6 21L24 7L42 21"
          stroke={accentColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 16.5V10.5H16.5V13"
          stroke={accentColor}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Intertwined M + A architectural pillars */}
        <path
          d="M12 40V23L20 33L28 23V40"
          stroke={primaryText}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M27 40L33.5 23L40 40"
          stroke={accentColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M29.6 34.5H37.4"
          stroke={accentColor}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Clean horizon baseline */}
        <path
          d="M8 43.5H40"
          stroke={accentColor}
          strokeOpacity="0.55"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-semibold tracking-tight whitespace-nowrap ${titleClass}`}
          style={{ color: primaryText }}
        >
          {brokerName}
        </span>
        {showSubtitle && (
          <span
            className="text-[9px] sm:text-[10px] font-sans font-semibold tracking-[0.24em] uppercase mt-1 whitespace-nowrap"
            style={{ color: secondaryText }}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
