'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  Layers,
  Server,
  Database,
  Wrench,
  BarChart3,
  Cloud,
  Cpu,
  BrainCircuit,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { cn } from '@/lib/utils';
import { WordMaskReveal, MaskedLineReveal } from '@/components/ui/wispr-motion';
import { SPRING_NAV, VIEWPORT_CONFIG } from '@/lib/animations';

const TECH_ICONS: Record<string, React.ElementType> = {
  Programming: Code2,
  Frontend: Layers,
  Backend: Server,
  Database: Database,
  Tools: Wrench,
  'Data Science': BarChart3,
  Cloud: Cloud,
};

const DOMAIN_ICONS = {
  Layers,
  Server,
  Cloud,
  Cpu,
  BrainCircuit,
};

export function ExpertiseSection() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = PORTFOLIO_DATA.techCategories;
  const visibleCategories =
    selectedCategory === 'All'
      ? categories
      : categories.filter((c) => c.title === selectedCategory);

  return (
    <section id="stack" className="py-24 px-4 max-w-6xl mx-auto scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 font-mono text-xs text-brand mb-4">
            <Code2 className="w-3.5 h-3.5" />
            <span>02 // TECHNOLOGY ECOSYSTEM</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink">
            <WordMaskReveal
              segments={[
                { text: 'Tech Stack &' },
                { text: 'Development Areas', accent: true },
              ]}
            />
          </h2>
          <MaskedLineReveal delay={0.08}>
            <p className="text-ink-secondary text-sm sm:text-base max-w-xl mt-2">
              Languages, frameworks, data science libraries, and Linux cloud tools I work with across projects and coursework.
            </p>
          </MaskedLineReveal>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl border border-hairline bg-surface shadow-surface-sm">
          {['All', ...categories.map((c) => c.title)].map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'relative px-3 py-1.5 rounded-xl font-mono text-[11px] transition-colors',
                  isSelected
                    ? 'text-brand-fg font-semibold'
                    : 'text-ink-secondary hover:text-ink hover:bg-surface-alt'
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId="stack-category-pill"
                    transition={SPRING_NAV}
                    className="absolute inset-0 rounded-xl bg-brand shadow-brand-glow"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Infinite Horizontal Tech Stack Marquee */}
      <div className="mb-10 overflow-hidden rounded-2xl border border-hairline bg-surface/70 py-3 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <div className="animate-marquee gap-4 px-4">
          {[...categories.flatMap((c) => c.items), ...categories.flatMap((c) => c.items)].map(
            (tech, i) => (
              <span
                key={`${tech}-${i}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-hairline bg-surface-alt px-3.5 py-1 font-mono text-xs text-ink-secondary"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                {tech}
              </span>
            )
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleCategories.map((category, idx) => {
          const Icon = TECH_ICONS[category.title] || Code2;
          return (
            <motion.div
              key={category.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              whileHover={{ y: -4 }}
              className="group rounded-3xl border border-hairline bg-surface p-6 shadow-surface-sm transition-all duration-300 hover:border-brand/50 hover:shadow-surface-md"
            >
              <div className="flex items-start justify-between gap-3 mb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-brand/25 bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-ink">{category.title}</h3>
                    <p className="font-mono text-[11px] text-ink-secondary">{category.description}</p>
                  </div>
                </div>
                <span className="rounded-full border border-hairline bg-surface-alt px-2.5 py-0.5 font-mono text-[10px] text-ink-secondary">
                  {category.items.length}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {category.items.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-surface-alt px-3 py-1.5 font-mono text-xs text-ink transition-colors group-hover:border-brand/30"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>

      <div id="domains" className="mt-20 pt-16 border-t border-hairline scroll-mt-24">
        <div className="mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-brand">
            Technical Interests &amp; Focus Areas
          </p>
          <h3 className="mt-2 text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-ink">
            <WordMaskReveal segments={[{ text: 'Engineering Domains' }]} />
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PORTFOLIO_DATA.domains.map((domain, idx) => {
            const Icon = DOMAIN_ICONS[domain.icon];
            return (
              <motion.div
                key={domain.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_CONFIG}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                whileHover={{ y: -4 }}
                className="group flex flex-col justify-between rounded-3xl border border-hairline bg-surface p-6 shadow-surface-sm transition-all hover:border-brand/45 hover:shadow-surface-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-hairline bg-surface-alt text-brand transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-brand/25 bg-brand/10 px-2.5 py-0.5 font-mono text-[10px] text-brand">
                      {domain.focusTag}
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-ink">{domain.title}</h4>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-ink-secondary">
                    {domain.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-1.5 pt-4 border-t border-hairline">
                  {domain.technologies.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-hairline bg-surface-alt px-2 py-0.5 font-mono text-[10px] text-ink-secondary"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
