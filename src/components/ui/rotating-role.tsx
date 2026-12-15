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
    <span className="inline-flex h-[1.25em] overflow-hidden align-bottom" aria-live="polite">
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          key={roles[activeIndex]}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -14, filter: 'blur(4px)' }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="whitespace-nowrap"
        >
          {roles[activeIndex]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
