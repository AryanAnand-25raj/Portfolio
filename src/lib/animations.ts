import type { Transition, Variants } from 'framer-motion';

/**
 * Centralized Animation Design System
 * Consistent timings, easing curves, and GPU-first (transform + opacity) variants.
 */
export const TIMINGS = {
  micro: 0.18,
  button: 0.24,
  page: 0.35,
  section: 0.52,
  reveal: 0.62,
  stagger: 0.08,
} as const;

export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const SPRING_NAV: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

export const VIEWPORT_CONFIG = {
  once: true,
  amount: 0.15,
} as const;

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: TIMINGS.section, ease: EASE_OUT_EXPO },
  },
};

export const blurSharp: Variants = {
  hidden: { opacity: 0, y: 14, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: TIMINGS.reveal, ease: EASE_OUT_EXPO },
  },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: TIMINGS.section, ease: EASE_OUT_EXPO },
  },
};

export const fadeDown: Variants = {
  hidden: { opacity: 0, y: -16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: TIMINGS.section, ease: EASE_OUT_EXPO },
  },
};

export const slideLeft: Variants = {
  hidden: { opacity: 0, x: 24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: TIMINGS.section, ease: EASE_OUT_EXPO },
  },
};

export const slideRight: Variants = {
  hidden: { opacity: 0, x: -24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: TIMINGS.section, ease: EASE_OUT_EXPO },
  },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: TIMINGS.stagger,
      delayChildren: 0.05,
    },
  },
};

export const staggerChildren: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: EASE_OUT_EXPO },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: TIMINGS.section, ease: EASE_OUT_EXPO },
  },
};

export const imageReveal: Variants = {
  hidden: {
    opacity: 0,
    clipPath: 'inset(8% 0% 8% 0% round 16px)',
    scale: 1.04,
  },
  visible: {
    opacity: 1,
    clipPath: 'inset(0% 0% 0% 0% round 16px)',
    scale: 1,
    transition: { duration: TIMINGS.reveal, ease: EASE_OUT_EXPO },
  },
};

export const pageTransition: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: TIMINGS.page, ease: EASE_OUT_EXPO },
  },
  exit: {
    opacity: 0,
    y: -16,
    transition: { duration: 0.25, ease: EASE_OUT_EXPO },
  },
};
