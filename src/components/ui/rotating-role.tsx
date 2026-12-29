'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface RotatingRoleProps {
  roles: readonly string[];
  intervalMs?: number;
}

/** A compact, accessible role rotator for hero copy. */
export function RotatingRole({ roles, intervalMs = 2800 }: RotatingRoleProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion || roles.length < 2) return;
    const interval = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % roles.length);
    }, intervalMs);
    return () => window.clearInterval(interval);
  }, [intervalMs, roles.length, shouldReduceMotion]);

  return (
    <span className="inline-flex max-w-full overflow-clip align-bottom leading-snug" aria-live="off">
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          key={roles[activeIndex]}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: .98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -14, scale: .98 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          {!shouldReduceMotion && <motion.span aria-hidden className="absolute blur-sm" initial={{opacity:.7}} animate={{opacity:0}} transition={{duration:.3}}>{roles[activeIndex]}</motion.span>}
          {roles[activeIndex]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
