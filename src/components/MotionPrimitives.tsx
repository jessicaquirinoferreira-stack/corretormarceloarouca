import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { Building2 } from 'lucide-react';

const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#9A7B4F] via-[#D4B483] to-[#126149] origin-left z-50 pointer-events-none"
      style={{ scaleX }}
    />
  );
}

export function SplitRevealText({
  text,
  className = '',
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  const words = text.split(' ');

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.26em]">
          <motion.span
            className="inline-block"
            initial={{ y: '105%', opacity: 0, filter: 'blur(4px)' }}
            animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
            transition={{
              duration: 0.78,
              delay: delay + idx * 0.045,
              ease: EASE_EDITORIAL,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function BlurTextReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={prefersReduced ? false : { opacity: 0, y: 16, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.75, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}

export function ArchitecturalSection({
  children,
  className = '',
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.section
      id={id}
      className={className}
      initial={prefersReduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.section>
  );
}

export function ArchitecturalMaskReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      className={`overflow-hidden ${className}`}
      initial={prefersReduced ? false : { opacity: 0, scale: 0.985 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.85, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Aceternity / React Bits inspired interactive radial cursor spotlight card.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(212, 180, 131, 0.16)',
}: {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const prefersReduced = useReducedMotion();

  const handleMouseMove = ({ currentTarget, clientX, clientY }: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  };

  const background = useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 80%)`;

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`group relative overflow-hidden ${className}`}
    >
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * Magic UI inspired animated border beam trace.
 */
export function BorderBeamCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <div className={`relative p-[1px] overflow-hidden ${className}`}>
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute -inset-[120%] opacity-40"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, transparent 290deg, #D4B483 330deg, transparent 360deg)',
          }}
        />
      )}
      <div className="relative h-full w-full">{children}</div>
    </div>
  );
}

/**
 * React Bits / Aceternity inspired magnetic cursor pull button wrapper.
 */
export function MagneticWrap({
  children,
  className = '',
  strength = 0.22,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18 });
  const springY = useSpring(y, { stiffness: 260, damping: 18 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={prefersReduced ? undefined : { x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * International editorial infinite marquee strip.
 */
export function EditorialMarquee({ items }: { items: string[] }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-6 py-4 text-xs tracking-[0.2em] uppercase text-[#525866]">
        {items.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
    );
  }

  const doubled = [...items, ...items, ...items];

  return (
    <div className="overflow-hidden border-y border-black/8 bg-white py-4 select-none">
      <motion.div
        className="flex items-center gap-10 whitespace-nowrap w-max"
        animate={{ x: ['0%', '-33.333%'] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      >
        {doubled.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="inline-flex items-center gap-10 text-xs font-medium tracking-[0.2em] uppercase text-[#525866]"
          >
            <span>{item}</span>
            <span className="text-[#9A7B4F]" aria-hidden="true">
              ·
            </span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function SubtleParallax({
  children,
  className = '',
  offset = 32,
}: {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={prefersReduced ? undefined : { y }} className="w-full h-full">
        {children}
      </motion.div>
    </div>
  );
}

export function EditorialCounter({
  value,
  suffix = '',
  prefix = '',
}: {
  value: number;
  suffix?: string;
  prefix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (!isInView || prefersReduced) {
      setDisplay(value);
      return;
    }
    const duration = 900;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isInView, value, prefersReduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display.toLocaleString('pt-BR')}
      {suffix}
    </span>
  );
}

export function SmartImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1C2129] via-[#14181F] to-[#0D1014] text-white/75 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-7 h-7 text-[#B48E57] mb-2.5 stroke-[1.5]" />
        <span className="font-display text-lg tracking-wide text-white/90">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
