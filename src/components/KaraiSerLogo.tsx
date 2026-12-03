import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { EASE_EXPO_OUT } from './MotionPrimitives';

interface KaraiSerLogoProps {
  compact?: boolean;
  subtitle?: string;
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  className?: string;
}

const FULL_HEIGHT_CLASS: Record<NonNullable<KaraiSerLogoProps['size']>, string> = {
  sm: 'h-7',
  md: 'h-8',
  lg: 'h-11 sm:h-12',
};

const MARK_HEIGHT_CLASS: Record<NonNullable<KaraiSerLogoProps['size']>, string> = {
  sm: 'h-7',
  md: 'h-8',
  lg: 'h-10',
};

export const KaraiSerLogo: React.FC<KaraiSerLogoProps> = ({
  compact = false,
  subtitle,
  inverted = false,
  size = 'md',
  animated = true,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();

  /* 
   * Logo image selection:
   * compact  → mark only (karaiser-mark-light.png)
   * inverted → dark logo for white bg (karaiser-logo-dark.png)
   * default  → light logo for dark bg (karaiser-logo-light.png)
   */
  const imgSrc = compact
    ? '/assets/karaiser-mark-light.png'
    : inverted
    ? '/assets/karaiser-logo-dark.png'
    : '/assets/karaiser-logo-light.png';

  const heightClass = compact ? MARK_HEIGHT_CLASS[size] : FULL_HEIGHT_CLASS[size];

  return (
    <motion.div
      initial={animated && !prefersReduced ? { opacity: 0, y: -4 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE_EXPO_OUT }}
      className={`inline-flex items-center gap-3 shrink-0 group select-none ${className}`}
    >
      {/* Logo container — PPT orange-accent treatment */}
      <div
        className={`relative flex items-center justify-center shrink-0 transition-all duration-200 ease-out group-hover:scale-[1.03] ${
          compact
            ? 'p-1.5 bg-[#111111] border border-[#f97316]/25 shadow-[0_0_16px_rgba(249,115,22,0.1)] group-hover:border-[#f97316]/50 group-hover:shadow-[0_0_24px_rgba(249,115,22,0.2)]'
            : ''
        }`}
        style={compact ? { borderRadius: '2px' } : undefined}
      >
        {/* Orange corner pip on compact mark — Zonar motif */}
        {compact && (
          <span
            className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[#f97316] pointer-events-none"
            style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 0)', borderRadius: '0' }}
            aria-hidden="true"
          />
        )}

        <img
          src={imgSrc}
          alt={compact ? 'KaraiSer emblem' : 'KaraiSer'}
          referrerPolicy="no-referrer"
          draggable={false}
          className={`${heightClass} w-auto object-contain block transition-[filter] duration-200 ${
            inverted
              ? 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
              : 'drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] group-hover:drop-shadow-[0_0_14px_rgba(249,115,22,0.25)]'
          }`}
        />
      </div>

      {/* Subtitle / wordmark separator */}
      {!compact && subtitle && (
        <div
          className={`pl-3 border-l min-w-0 ${
            inverted ? 'border-black/15' : 'border-[#f97316]/25'
          }`}
        >
          <div
            className={`text-[10px] font-mono uppercase tracking-[0.16em] font-medium whitespace-nowrap leading-tight ${
              inverted ? 'text-[#737373]' : 'text-[#737373]'
            }`}
          >
            {subtitle}
          </div>
        </div>
      )}
    </motion.div>
  );
};
