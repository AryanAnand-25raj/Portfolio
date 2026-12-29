'use client';

import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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
  const reduced = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = PORTFOLIO_DATA.techCategories;
  const visibleCategories =
    selectedCategory === 'All'
      ? categories
      : categories.filter((c) => c.title === selectedCategory);

  return (
    <section id="stack" className="py-24 px-4 max-w-6xl mx-auto scroll-mt-24">
      <div className="flex flex-col items-start mb-6 gap-4">
        <div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink">
            Technical <em className="text-brand">skills</em>
          </h2>

            <p className="text-ink-secondary text-sm sm:text-base max-w-xl mt-2">
              I use these tools in coursework, side projects and deployment practice.
            </p>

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
                <span className="relative z-10">{({ Programming:'Languages', Database:'Databases', Cloud:'Cloud & DevOps', Tools:'Developer Tools' } as Record<string,string>)[cat] ?? cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleCategories.map((category, idx) => {
          const Icon = TECH_ICONS[category.title] || Code2;
          return (
            <motion.div
              key={category.title}
              layout={reduced ? false : 'position'}
              initial={reduced ? false : { opacity: 0, y: 24, scale: .9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: .2 }}
              transition={{ duration: 0.35, delay: idx * 0.05, layout: {duration:.35} }}
              whileHover={reduced ? undefined : { y: -4, scale:1.02, transition:{duration:.25} }}
              className="group border-t border-hairline py-6 px-2 transition-colors duration-300 hover:border-brand/50 hover:bg-surface/50"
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
                    className="inline-flex items-center gap-1.5 pr-3 py-1 text-sm text-ink-secondary"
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

      <div id="domains" className="mt-8 pt-8 border-t border-hairline scroll-mt-24">
        <div className="mb-5">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-brand">
            Technical Interests &amp; Focus Areas
          </p>
          <h3 className="mt-2 text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-ink">
            Engineering domains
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
                className="group flex flex-col justify-between border-t border-hairline py-6 px-2 transition-colors hover:border-brand/45 hover:bg-surface/50"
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
