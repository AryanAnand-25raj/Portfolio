'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { GitCommit, CheckCircle2, Clock } from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { fadeUp, slideRight, VIEWPORT_CONFIG } from '@/lib/animations';
import { WordMaskReveal, MaskedLineReveal } from '@/components/ui/wispr-motion';

export function LearningJourney() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 80%', 'end 60%'],
  });
  const scaleY = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  return (
    <section id="journey" className="py-24 px-4 max-w-5xl mx-auto scroll-mt-24">
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_CONFIG}
        className="mb-14"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 font-mono text-xs text-brand mb-4">
          <GitCommit className="w-3.5 h-3.5" />
          <span>04 // LEARNING JOURNEY</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink">
          <WordMaskReveal
            segments={[
              { text: 'Engineering Progression' },
              { text: 'Timeline', accent: true },
            ]}
          />
        </h2>
        <MaskedLineReveal delay={0.08}>
          <p className="text-ink-secondary text-sm sm:text-base max-w-xl mt-2">
            A structured progression from core programming fundamentals to full-stack architecture, cloud Linux systems, and applied ML.
          </p>
        </MaskedLineReveal>
      </motion.div>

      <div ref={containerRef} className="relative space-y-6">
        {/* Static track */}
        <div
          aria-hidden="true"
          className="absolute left-[19px] top-2 bottom-2 w-px bg-hairline"
        />
        {/* Scroll-linked animated progress line */}
        <motion.div
          style={{ scaleY }}
          aria-hidden="true"
          className="absolute left-[19px] top-2 bottom-2 w-px origin-top bg-gradient-to-b from-brand via-brand-highlight to-brand"
        />

        {PORTFOLIO_DATA.learningJourney.map((item, idx) => (
          <motion.div
            key={item.id}
            variants={slideRight}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
            transition={{ delay: idx * 0.05 }}
            className="relative pl-12 sm:pl-14"
          >
            <div className="absolute left-0 top-6 flex h-10 w-10 items-center justify-center rounded-full border border-brand/40 bg-surface font-mono text-xs font-bold text-brand shadow-surface-sm">
              {item.step}
            </div>

            <div className="rounded-3xl border border-hairline bg-surface p-6 shadow-surface-sm transition-all duration-300 hover:border-brand/50 hover:shadow-surface-md">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-brand">
                    {item.category}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-ink mt-0.5">
                    {item.title}
                  </h3>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] ${
                    item.status === 'Completed Foundation'
                      ? 'border-success/25 bg-success/10 text-success'
                      : 'border-brand/30 bg-brand/10 text-brand'
                  }`}
                >
                  {item.status === 'Completed Foundation' ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <Clock className="h-3 w-3" />
                  )}
                  {item.status}
                </span>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-ink-secondary">
                {item.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t border-hairline">
                {item.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-hairline bg-surface-alt px-2.5 py-1 font-mono text-[11px] text-ink"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
