/**
 * Shared Retro Royal motion choreography curves, springs, and scroll-depth presets.
 */

export const ROYAL_EASE = [0.22, 1, 0.36, 1] as const;

export const ROYAL_SPRING = {
  type: 'spring' as const,
  stiffness: 280,
  damping: 26,
  mass: 0.85,
};

export const ROYAL_SCROLL_SPRING = {
  stiffness: 115,
  damping: 24,
  mass: 0.5,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.12,
} as const;

export const fadeUpVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: ROYAL_EASE,
    },
  },
};

export const staggerGridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.05,
    },
  },
};

export const staggerCardVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: ROYAL_EASE,
    },
  },
};
