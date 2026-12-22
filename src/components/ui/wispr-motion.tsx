'use client';

import React, { useRef } from 'react';
import {
  motion,
  MotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { EASE_OUT_EXPO, VIEWPORT_CONFIG } from '@/lib/animations';

export interface WordSegment {
  text: string;
  accent?: boolean;
}

interface WordMaskRevealProps {
  segments: WordSegment[];
  className?: string;
  trigger?: 'mount' | 'inView';
  staggerDelay?: number;
  baseDelay?: number;
}

/**
 * Editorial masked word-by-word entrance inspired by Wispr Flow typography reveals.
 * Preserves exact wording and screen-reader semantics cleanly.
 */
export function WordMaskReveal({
  segments,
  className,
  trigger = 'inView',
  staggerDelay = 0.045,
  baseDelay = 0,
}: WordMaskRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  const words: Array<{ word: string; accent?: boolean }> = [];
  for (const seg of segments) {
    const tokens = seg.text.trim().split(/\s+/).filter(Boolean);
    for (const token of tokens) {
      words.push({ word: token, accent: seg.accent });
    }
  }

  if (shouldReduceMotion) {
    return (
      <span className={className}>
        {segments.map((seg, i) => (
          <span key={i} className={seg.accent ? 'text-brand' : undefined}>
            {seg.text}
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className={className}>
      {words.map((item, idx) => (
        <span
          key={`${item.word}-${idx}`}
          className="inline-block overflow-hidden align-bottom"
        >
          <motion.span
            initial={{ y: '105%', opacity: 0 }}
            {...(trigger === 'mount'
              ? { animate: { y: '0%', opacity: 1 } }
              : {
                  whileInView: { y: '0%', opacity: 1 },
                  viewport: VIEWPORT_CONFIG,
                })}
            transition={{
              duration: 0.56,
              delay: baseDelay + idx * staggerDelay,
              ease: EASE_OUT_EXPO,
            }}
            className={item.accent ? 'inline-block text-brand' : 'inline-block'}
          >
            {item.word}
          </motion.span>
          {idx < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}

interface HighlightWordProps {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}

function HighlightWord({ word, index, total, progress }: HighlightWordProps) {
  const start = index / total;
  const end = Math.min(1, start + 1.35 / total);
  const opacity = useTransform(progress, [start, end], [0.28, 1]);

  return (
    <motion.span style={{ opacity }} className="inline-block will-change-[opacity]">
      {word}
    </motion.span>
  );
}

interface ScrollWordHighlightProps {
  text: string;
  className?: string;
}

/**
 * Scroll-scrubbed progressive word illumination (Wispr Flow storytelling pattern).
 * Renders the exact input copy at 100% opacity when reduced motion is enabled.
 */
export function ScrollWordHighlight({ text, className }: ScrollWordHighlightProps) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 86%', 'end 52%'],
  });

  const words = text.split(/\s+/).filter(Boolean);

  if (shouldReduceMotion) {
    return (
      <p ref={containerRef} className={className}>
        {text}
      </p>
    );
  }

  return (
    <p ref={containerRef} aria-label={text} className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <HighlightWord
            word={word}
            index={idx}
            total={words.length}
            progress={scrollYProgress}
          />
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </p>
  );
}

interface MaskedLineRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Smooth masked container reveal for quotes, taglines, and lead copy.
 */
export function MaskedLineReveal({
  children,
  className,
  delay = 0.08,
}: MaskedLineRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, clipPath: 'inset(0 0 100% 0)' }}
      whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
      viewport={VIEWPORT_CONFIG}
      transition={{ duration: 0.58, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
