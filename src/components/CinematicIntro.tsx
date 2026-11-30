import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface CinematicIntroProps {
  brokerName: string;
  subtitle?: string;
  onComplete: () => void;
}

const EASE_ARCHITECTURAL = [0.22, 1, 0.36, 1] as const;
const EASE_WRITING = [0.37, 0, 0.63, 1] as const;

/**
 * 6-second free-form cinematic architectural intro:
 * Draws a large, realistic two-point perspective contemporary luxury residence
 * directly in open space (no enclosing squares, frames, or circles) and writes
 * the broker's name smoothly left-to-right before revealing the site.
 */
export function CinematicIntro({
  brokerName,
  subtitle = 'Coordenador Imobiliário · Swell · Especialista em MCMV & Consórcio',
  onComplete,
}: CinematicIntroProps) {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const durationMs = prefersReduced ? 1200 : 6000;
    const fadeTimer = setTimeout(() => {
      setVisible(false);
    }, durationMs - 700);
    const doneTimer = setTimeout(() => {
      onComplete();
    }, durationMs);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete, prefersReduced]);

  const handleSkip = () => {
    setVisible(false);
    setTimeout(onComplete, 300);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="cinematic-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.015 }}
          transition={{ duration: 0.7, ease: EASE_ARCHITECTURAL }}
          className="fixed inset-0 z-50 bg-[#06080B] text-white flex flex-col items-center justify-center overflow-hidden select-none"
        >
          {/* Open nocturnal architectural atmosphere — completely boundless */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.85, 0.65] }}
            transition={{ duration: 5.4, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 72% 48% at 50% 44%, rgba(212, 180, 131, 0.14) 0%, rgba(18, 97, 73, 0.08) 42%, transparent 76%)',
            }}
          />

          {/* Subtle cinematic light ray sweeping diagonally across open space */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, x: '-20%' }}
            animate={{ opacity: [0, 0.28, 0], x: ['-20%', '18%', '40%'] }}
            transition={{ duration: 5.2, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 40% 25% at 50% 38%, rgba(245, 229, 200, 0.12) 0%, transparent 70%)',
            }}
          />

          {/* Large, free architectural perspective drawing spanning the open viewport */}
          <div className="relative w-[96vw] max-w-[1220px] flex flex-col items-center">
            <svg
              viewBox="0 0 1200 470"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-auto overflow-visible"
              aria-label="Desenho arquitetônico realista de residência contemporânea"
            >
              <defs>
                <linearGradient id="introRoofGold" x1="80" y1="60" x2="1120" y2="340" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFF2DC" stopOpacity="0.95" />
                  <stop offset="45%" stopColor="#DEC08F" stopOpacity="1" />
                  <stop offset="100%" stopColor="#9A7B4F" stopOpacity="0.9" />
                </linearGradient>

                <linearGradient id="introHorizonFade" x1="20" y1="360" x2="1180" y2="360" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                  <stop offset="14%" stopColor="#D4B483" stopOpacity="0.45" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.65" />
                  <stop offset="86%" stopColor="#D4B483" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>

                <linearGradient id="introPoolFade" x1="120" y1="400" x2="1080" y2="400" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#9ED4C0" stopOpacity="0" />
                  <stop offset="25%" stopColor="#D4B483" stopOpacity="0.38" />
                  <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#9ED4C0" stopOpacity="0" />
                </linearGradient>

                <radialGradient id="introLivingWarmth" cx="50%" cy="55%" r="55%">
                  <stop offset="0%" stopColor="#F5D7A1" stopOpacity="0.34" />
                  <stop offset="55%" stopColor="#D4B483" stopOpacity="0.11" />
                  <stop offset="100%" stopColor="#D4B483" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="introRightWarmth" cx="50%" cy="55%" r="55%">
                  <stop offset="0%" stopColor="#E6C792" stopOpacity="0.24" />
                  <stop offset="60%" stopColor="#126149" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#126149" stopOpacity="0" />
                </radialGradient>

                <filter id="softGoldGlow" x="-15%" y="-15%" width="130%" height="130%">
                  <feGaussianBlur stdDeviation="2.4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Soft atmospheric interior glow behind glass walls (organic radial pools, no hard boxes) */}
              <motion.ellipse
                cx="565"
                cy="275"
                rx="195"
                ry="95"
                fill="url(#introLivingWarmth)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.6, delay: 2.0, ease: 'easeOut' }}
              />
              <motion.ellipse
                cx="860"
                cy="290"
                rx="135"
                ry="75"
                fill="url(#introRightWarmth)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.5, delay: 2.25, ease: 'easeOut' }}
              />

              {/* Sweeping open horizon & terraced landscape planes */}
              <motion.path
                d="M 24 362 L 1176 362"
                stroke="url(#introHorizonFade)"
                strokeWidth="1.2"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.5, delay: 0.05, ease: EASE_ARCHITECTURAL }}
              />
              <motion.path
                d="M 140 374 L 1060 374"
                stroke="url(#introPoolFade)"
                strokeWidth="1"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.3, delay: 0.3, ease: EASE_ARCHITECTURAL }}
              />

              {/* Two-point perspective primary sculptural roof & left gable ridge */}
              <motion.path
                d="M 176 226 L 514 58 L 842 204"
                stroke="url(#introRoofGold)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#softGoldGlow)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.55, delay: 0.15, ease: EASE_ARCHITECTURAL }}
              />

              {/* Perspective roof fascia & receding soffit depth */}
              <motion.path
                d="M 192 235 L 514 77 L 824 212 M 176 226 L 236 250 L 514 114 L 788 228"
                stroke="rgba(255, 255, 255, 0.58)"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.45, delay: 0.45, ease: EASE_ARCHITECTURAL }}
              />

              {/* Cantilevered modern flat pavilion wing extending gracefully right in perspective */}
              <motion.path
                d="M 730 198 L 1034 218 L 1018 235 L 728 214 M 730 198 L 948 184 L 1034 218"
                stroke="url(#introRoofGold)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.25, delay: 0.75, ease: EASE_ARCHITECTURAL }}
              />

              {/* Left receding architectural wing & terrace overhang */}
              <motion.path
                d="M 134 252 L 328 222 L 328 238 L 146 266"
                stroke="rgba(222, 192, 143, 0.78)"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.05, delay: 0.9, ease: EASE_ARCHITECTURAL }}
              />

              {/* Architectural stone/concrete chimney monolith with perspective side */}
              <motion.path
                d="M 382 146 V 76 L 418 82 V 130 M 382 76 L 358 84 V 156"
                stroke="rgba(255, 255, 255, 0.78)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.0, delay: 0.95, ease: EASE_ARCHITECTURAL }}
              />

              {/* Primary structural vertical walls & slender architectural steel columns */}
              <motion.path
                d="M 218 252 V 362 M 328 224 V 362 M 728 206 V 362 M 972 232 V 362 M 1006 234 V 362"
                stroke="rgba(255, 255, 255, 0.86)"
                strokeWidth="1.8"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.2, delay: 1.1, ease: EASE_ARCHITECTURAL }}
              />

              {/* Upper mezzanine balcony slab & floating glass balustrade */}
              <motion.path
                d="M 328 244 L 728 244 M 328 232 L 728 232 M 392 232 V 244 M 472 232 V 244 M 556 232 V 244 M 642 232 V 244"
                stroke="#DEC08F"
                strokeWidth="1.3"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.15, delay: 1.35, ease: EASE_ARCHITECTURAL }}
              />

              {/* Double-height floor-to-ceiling glass curtain wall mullions */}
              <motion.path
                d="M 392 174 V 362 M 462 140 V 362 M 514 114 V 362 M 576 140 V 362 M 648 172 V 362"
                stroke="rgba(255, 255, 255, 0.48)"
                strokeWidth="1.15"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.2, delay: 1.55, ease: EASE_ARCHITECTURAL }}
              />

              {/* Subtle interior architectural details: floating staircase & pivot entrance door */}
              <motion.path
                d="M 484 362 V 268 H 544 V 362 M 532 316 H 538 M 404 352 L 456 312 M 412 340 H 442 M 424 328 H 454"
                stroke="rgba(245, 229, 200, 0.58)"
                strokeWidth="1.15"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.05, delay: 1.8, ease: EASE_ARCHITECTURAL }}
              />

              {/* Right panoramic lounge glass frames & vertical brise-soleil timber louvers */}
              <motion.path
                d="M 760 232 H 948 V 362 M 760 232 V 362 M 824 232 V 362 M 886 232 V 362 M 926 240 V 354 M 936 240 V 354"
                stroke="rgba(255, 255, 255, 0.62)"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.1, delay: 1.85, ease: EASE_ARCHITECTURAL }}
              />

              {/* Floating limestone entrance steps & infinity reflecting pool perspective lines */}
              <motion.path
                d="M 462 362 H 572 M 446 373 H 588 M 430 384 H 604 M 620 388 H 962 M 640 400 H 920 M 220 388 H 396"
                stroke="rgba(222, 192, 143, 0.55)"
                strokeWidth="1.2"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.1, delay: 2.05, ease: EASE_ARCHITECTURAL }}
              />

              {/* Organic botanical landscape strokes (coastal palms & cypress silhouettes, unframed) */}
              <motion.path
                d="M 118 362 C 122 308 148 274 170 250 M 156 266 C 128 260 104 272 90 286 M 158 264 C 176 250 202 252 218 262 M 152 276 C 134 282 120 296 112 310"
                stroke="rgba(76, 175, 136, 0.58)"
                strokeWidth="1.35"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.15, delay: 2.15, ease: EASE_ARCHITECTURAL }}
              />
              <motion.path
                d="M 1054 362 C 1052 314 1068 276 1086 246 M 1076 268 C 1048 258 1022 268 1008 282 M 1076 266 C 1096 252 1124 256 1138 270 M 1074 282 C 1094 286 1112 298 1122 312"
                stroke="rgba(76, 175, 136, 0.54)"
                strokeWidth="1.35"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.15, delay: 2.25, ease: EASE_ARCHITECTURAL }}
              />

              {/* Subtle architectural shimmer reflections on the infinity pool */}
              <motion.path
                d="M 690 414 H 885 M 730 426 H 845 M 470 408 H 560"
                stroke="rgba(255, 255, 255, 0.25)"
                strokeWidth="1"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.7 }}
                transition={{ duration: 1.0, delay: 2.4, ease: EASE_ARCHITECTURAL }}
              />
            </svg>

            {/* Name written left-to-right freely beneath the house with luminous pen-nib tracking */}
            <div className="mt-2 sm:mt-4 text-center flex flex-col items-center">
              <div className="relative inline-block">
                <motion.span
                  initial={prefersReduced ? { opacity: 1 } : { clipPath: 'inset(0 100% 0 0)', opacity: 0.95 }}
                  animate={prefersReduced ? { opacity: 1 } : { clipPath: 'inset(0 0% 0 0)', opacity: 1 }}
                  transition={{ duration: 1.65, delay: 2.55, ease: EASE_WRITING }}
                  className="inline-block font-display italic font-medium text-[clamp(2.65rem,6.6vw,5.4rem)] tracking-[0.015em] leading-[1.06] text-white px-2"
                  style={{
                    textShadow: '0 8px 36px rgba(212, 180, 131, 0.22)',
                  }}
                >
                  {brokerName}
                </motion.span>

                {/* Luminous drafting pen-nib traveling along the baseline as the name is written */}
                {!prefersReduced && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ left: '0%', opacity: 0, scale: 0.4 }}
                    animate={{
                      left: ['0%', '100%'],
                      opacity: [0, 1, 1, 0],
                      scale: [0.5, 1.15, 1, 0.3],
                    }}
                    transition={{
                      duration: 1.65,
                      delay: 2.55,
                      ease: EASE_WRITING,
                      times: [0, 0.08, 0.9, 1],
                    }}
                    className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#FFF5DF]"
                    style={{
                      boxShadow: '0 0 18px 6px rgba(222, 192, 143, 0.75), 0 0 36px 10px rgba(222, 192, 143, 0.35)',
                    }}
                  />
                )}
              </div>

              {/* Flowing hand-drawn calligraphic underline flourish */}
              <svg
                viewBox="0 0 420 26"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-64 sm:w-96 h-auto mt-1 overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="introSignatureLine" x1="14" y1="14" x2="406" y2="9" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#DEC08F" stopOpacity="0" />
                    <stop offset="18%" stopColor="#FFF2DC" stopOpacity="0.95" />
                    <stop offset="55%" stopColor="#DEC08F" stopOpacity="1" />
                    <stop offset="100%" stopColor="#9A7B4F" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <motion.path
                  d="M 14 14 C 125 6, 295 20, 406 9"
                  stroke="url(#introSignatureLine)"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.95 }}
                  transition={{ duration: 0.95, delay: 3.9, ease: EASE_ARCHITECTURAL }}
                />
              </svg>

              <motion.p
                initial={{ opacity: 0, y: 10, letterSpacing: '0.32em' }}
                animate={{ opacity: 1, y: 0, letterSpacing: '0.22em' }}
                transition={{ duration: 0.85, delay: 4.2, ease: EASE_ARCHITECTURAL }}
                className="mt-2.5 text-[11px] sm:text-xs font-medium uppercase text-[#DEC08F]/90 px-4"
              >
                {subtitle}
              </motion.p>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={handleSkip}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.75 }}
            whileHover={{ opacity: 1, scale: 1.02 }}
            transition={{ delay: 0.8 }}
            className="fixed bottom-6 right-6 px-5 py-2 rounded-full border border-white/20 bg-white/[0.03] backdrop-blur-sm text-xs font-medium text-white/80 hover:text-white hover:border-[#DEC08F]/60 transition-all cursor-pointer"
          >
            Pular apresentação
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
