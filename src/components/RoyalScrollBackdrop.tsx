import React from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { ROYAL_SCROLL_SPRING } from '../lib/motion';

/**
 * Interactive multi-depth scroll backdrop sitting behind all storefront foreground layers.
 * Uses compositor-only transforms (translateY, rotate, scale) driven by smoothed scroll progress.
 */
export const RoyalScrollBackdrop: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, ROYAL_SCROLL_SPRING);

  // Far background atmospheric glow strata
  const topGlowY = useTransform(smoothProgress, [0, 1], ['0vh', '22vh']);
  const topGlowScale = useTransform(smoothProgress, [0, 0.5, 1], [1, 1.12, 0.98]);

  const bottomGlowY = useTransform(smoothProgress, [0, 1], ['8vh', '-26vh']);
  const bottomGlowScale = useTransform(smoothProgress, [0, 0.5, 1], [0.96, 1.08, 1.16]);

  // Midground geometric antique-gold filigree strata
  const crestRightY = useTransform(smoothProgress, [0, 1], ['-6vh', '32vh']);
  const crestRightRotate = useTransform(smoothProgress, [0, 1], [0, 36]);

  const crestLeftY = useTransform(smoothProgress, [0, 1], ['28vh', '-18vh']);
  const crestLeftRotate = useTransform(smoothProgress, [0, 1], [12, -24]);

  const centerLineY = useTransform(smoothProgress, [0, 1], ['0vh', '-14vh']);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
    >
      {/* Layer 0: Subtle Warm Parchment Ambient Wash */}
      <motion.div
        style={{ y: topGlowY, scale: topGlowScale }}
        className="absolute -top-32 -left-24 w-[38rem] h-[38rem] rounded-full bg-[radial-gradient(circle,rgba(198,151,56,0.11)_0%,rgba(198,151,56,0.03)_45%,transparent_72%)]"
      />

      <motion.div
        style={{ y: bottomGlowY, scale: bottomGlowScale }}
        className="absolute -bottom-40 -right-24 w-[42rem] h-[42rem] rounded-full bg-[radial-gradient(circle,rgba(74,14,30,0.08)_0%,rgba(123,27,50,0.03)_48%,transparent_74%)]"
      />

      {/* Layer 1: Midground Architectural Hairline Lattice */}
      <motion.div
        style={{ y: centerLineY }}
        className="absolute inset-x-0 top-0 h-[130vh] opacity-[0.35] bg-[linear-gradient(to_right,rgba(166,124,46,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(166,124,46,0.045)_1px,transparent_1px)] bg-[size:88px_88px]"
      />

      {/* Layer 2: Upper-Right Rotating Antique Gold Crest Ring */}
      <motion.svg
        style={{ y: crestRightY, rotate: crestRightRotate }}
        viewBox="0 0 320 320"
        fill="none"
        className="absolute top-16 -right-28 w-72 h-72 md:w-96 md:h-96 text-brand-gold/25"
      >
        <circle cx="160" cy="160" r="144" stroke="currentColor" strokeWidth="0.9" strokeDasharray="4 6" />
        <circle cx="160" cy="160" r="112" stroke="currentColor" strokeWidth="0.75" />
        <rect
          x="76"
          y="76"
          width="168"
          height="168"
          transform="rotate(45 160 160)"
          stroke="currentColor"
          strokeWidth="0.75"
        />
        <rect
          x="96"
          y="96"
          width="128"
          height="128"
          stroke="currentColor"
          strokeWidth="0.6"
        />
      </motion.svg>

      {/* Layer 2B: Lower-Left Counter-Rotating Filigree Crest */}
      <motion.svg
        style={{ y: crestLeftY, rotate: crestLeftRotate }}
        viewBox="0 0 280 280"
        fill="none"
        className="absolute bottom-8 -left-24 w-64 h-64 md:w-80 md:h-80 text-brand-maroon/15"
      >
        <circle cx="140" cy="140" r="126" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="140" cy="140" r="96" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 5" />
        <polygon
          points="140,26 254,140 140,254 26,140"
          stroke="currentColor"
          strokeWidth="0.8"
        />
      </motion.svg>
    </div>
  );
};
