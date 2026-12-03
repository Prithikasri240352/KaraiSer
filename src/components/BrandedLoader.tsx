import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { EASE_EXPO_OUT } from './MotionPrimitives';

interface BrandedLoaderProps {
  message?: string;
}

export const BrandedLoader: React.FC<BrandedLoaderProps> = ({
  message = 'Initializing Flood Intelligence Workspace',
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReduced ? 0.05 : 0.28, ease: EASE_EXPO_OUT }}
      className="fixed inset-0 z-[120] bg-[#0d0d0d] ks-arch-grid flex flex-col items-center justify-center px-6 select-none overflow-hidden"
      role="status"
      aria-live="polite"
      aria-label={message}
    >
      {/* Orange ambient radial glow */}
      <div
        className="pointer-events-none absolute w-[500px] h-[500px] rounded-full opacity-20 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #f97316 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      {/* Ghost 'K' — Zonar large bg numeral motif */}
      <div
        className="pointer-events-none absolute font-display font-black select-none"
        style={{
          fontSize: 'clamp(12rem, 35vw, 22rem)',
          color: 'rgba(249,115,22,0.04)',
          letterSpacing: '-0.04em',
          lineHeight: 1,
          bottom: '-2rem',
          right: '-2rem',
        }}
        aria-hidden="true"
      >
        K
      </div>

      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.42, ease: EASE_EXPO_OUT }}
        className="relative z-10 flex flex-col items-center text-center max-w-xs w-full"
      >
        {/* Logo mark — orange-accented container */}
        <div className="relative w-24 h-24 flex items-center justify-center mb-5">
          {/* Pulsing orange ring — Zonar circle motif */}
          {!prefersReduced && (
            <motion.span
              aria-hidden="true"
              animate={{ scale: [0.9, 1.22, 0.9], opacity: [0.4, 0.05, 0.4] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 border border-[#f97316]"
              style={{ borderRadius: '2px' }}
            />
          )}
          {/* Inner container */}
          <div
            className="w-20 h-20 bg-[#111111] border border-[#f97316]/25 flex items-center justify-center shadow-[0_0_40px_rgba(249,115,22,0.15)]"
            style={{ borderRadius: '2px' }}
          >
            <motion.img
              src="/assets/karaiser-mark-light.png"
              alt="KaraiSer"
              referrerPolicy="no-referrer"
              draggable={false}
              animate={prefersReduced ? undefined : { y: [0, -3, 0] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
              className="h-12 w-auto object-contain"
              style={{ filter: 'drop-shadow(0 0 12px rgba(249,115,22,0.3))' }}
            />
          </div>

          {/* Orange corner pip — Zonar motif */}
          <div
            className="absolute -top-1 -right-1 w-3 h-3 bg-[#f97316]"
            style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 0)' }}
            aria-hidden="true"
          />
        </div>

        {/* Wordmark */}
        <img
          src="/assets/karaiser-logo-light.png"
          alt="KaraiSer"
          referrerPolicy="no-referrer"
          draggable={false}
          className="h-8 w-auto object-contain mb-6"
          style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.5))' }}
        />

        {/* Scan-line progress bar — orange on black */}
        <div
          className="w-48 h-[2px] bg-white/[0.06] overflow-hidden mb-4"
        >
          {prefersReduced ? (
            <div className="h-full w-full bg-[#f97316]" />
          ) : (
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '350%' }}
              transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
              className="h-full w-1/3 bg-gradient-to-r from-transparent via-[#f97316] to-transparent"
            />
          )}
        </div>

        {/* Message */}
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#525252]">
          {message}
        </p>
      </motion.div>
    </motion.div>
  );
};
