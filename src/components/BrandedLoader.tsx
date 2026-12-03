import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { KaraiSerLogo } from './KaraiSerLogo';
import { EASE_EXPO_OUT } from './MotionPrimitives';

interface BrandedLoaderProps {
  message?: string;
}

export const BrandedLoader: React.FC<BrandedLoaderProps> = ({
  message = 'Initializing KaraiSer Flood Intelligent System',
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReduced ? 0.05 : 0.28, ease: EASE_EXPO_OUT }}
      className="fixed inset-0 z-[120] ks-hero-gradient ks-arch-grid flex flex-col items-center justify-center px-6 select-none overflow-hidden"
      role="status"
      aria-live="polite"
      aria-label={message}
    >
      {/* Emerald ambient radial glow */}
      <div
        className="pointer-events-none absolute w-[480px] h-[480px] rounded-full opacity-25 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_EXPO_OUT }}
        className="relative z-10 flex flex-col items-center text-center max-w-sm w-full"
      >
        {/* PPT Squircle Emblem Frame */}
        <div className="relative w-24 h-24 flex items-center justify-center mb-6">
          {!prefersReduced && (
            <motion.span
              aria-hidden="true"
              animate={{ scale: [0.94, 1.16, 0.94], opacity: [0.45, 0.1, 0.45] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 rounded-2xl border border-emerald-500/45"
            />
          )}
          <div className="w-20 h-20 rounded-2xl bg-white border border-emerald-600/25 flex items-center justify-center shadow-[0_16px_38px_rgba(5,150,105,0.16)]">
            <KaraiSerLogo compact size="lg" animated={false} />
          </div>
        </div>

        <KaraiSerLogo size="md" animated={false} className="mb-2" />
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-700 mb-6">
          KaraiSer Flood Intelligent System
        </div>

        {/* Capsule emerald progress bar */}
        <div className="w-52 h-1.5 rounded-full bg-emerald-950/10 overflow-hidden mb-4">
          {prefersReduced ? (
            <div className="h-full w-full ks-pill-bar" />
          ) : (
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '340%' }}
              transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
              className="h-full w-1/3 rounded-full bg-gradient-to-r from-emerald-400 via-emerald-600 to-emerald-700"
            />
          )}
        </div>

        <p className="text-xs font-medium tracking-wide text-[#4a5c53]">
          {message}
        </p>
      </motion.div>
    </motion.div>
  );
};
