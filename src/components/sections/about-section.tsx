'use client';

import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { User, GraduationCap, MapPin, Terminal, ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import {
  WordMaskReveal,
  ScrollWordHighlight,
  MaskedLineReveal,
} from '@/components/ui/wispr-motion';
import {
  fadeUp,
  staggerContainer,
  staggerChildren,
  VIEWPORT_CONFIG,
} from '@/lib/animations';

const PROFILE_HIGHLIGHTS = [
  { label: 'B.Tech CSE (AKTU)', value: '2025–2029', sub: 'Galgotias College' },
  { label: 'Web Foundations', value: 'HTML / CSS / JS', sub: 'PHP & MySQL' },
  { label: 'Python ML', value: 'Scikit-learn', sub: 'Pandas • NumPy • Matplotlib' },
  { label: 'Current Focus', value: 'MERN', sub: 'Full-stack learning journey' },
];

export function AboutSection() {
  const photoWrapRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: photoWrapRef,
    offset: ['start end', 'end start'],
  });
  const photoParallaxY = useTransform(scrollYProgress, [0, 1], [16, -16]);

  return (
    <section id="about" className="py-24 px-4 max-w-6xl mx-auto scroll-mt-24">
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_CONFIG}
        className="mb-14 max-w-3xl"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 font-mono text-xs text-brand mb-4">
          <User className="w-3.5 h-3.5" />
          <span>01 // ABOUT &amp; PORTFOLIO</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-ink leading-tight">
          <WordMaskReveal
            segments={[
              { text: 'Building practical software from' },
              { text: 'first principles.', accent: true },
            ]}
          />
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <motion.div
          ref={photoWrapRef}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_CONFIG}
          transition={{ duration: 0.5 }}
          className="lg:col-span-5 rounded-3xl border border-hairline bg-surface p-6 shadow-surface-sm flex flex-col justify-between"
        >
          <div className="relative aspect-[4/3.6] w-full overflow-hidden rounded-2xl border border-hairline bg-canvas-subtle">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <motion.img
              style={{ y: shouldReduceMotion ? 0 : photoParallaxY }}
              src={PORTFOLIO_DATA.personal.avatarCasual}
              alt={`${PORTFOLIO_DATA.personal.name} at campus`}
              loading="lazy"
              decoding="async"
              className="h-[108%] w-full object-cover object-top transition-transform duration-500 hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface/90 backdrop-blur-md px-3 py-1 font-mono text-[11px] text-ink shadow-surface-sm">
                <MapPin className="h-3 w-3 text-brand" />
                {PORTFOLIO_DATA.personal.location}
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between border-b border-hairline pb-3">
              <div>
                <h3 className="text-lg font-bold text-ink">
                  {PORTFOLIO_DATA.personal.name}
                </h3>
                <p className="font-mono text-xs text-brand">
                  {PORTFOLIO_DATA.personal.title}
                </p>
              </div>
              <a
                href={PORTFOLIO_DATA.personal.socials.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface-alt px-3 py-1.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-brand/50 hover:text-ink"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-ink-secondary">
              <GraduationCap className="h-4 w-4 shrink-0 text-brand" />
              <span>Galgotias College of Engineering &amp; Technology (AKTU)</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="lg:col-span-7 flex flex-col justify-between gap-6"
        >
          <div className="rounded-3xl border border-hairline bg-surface p-6 sm:p-8 shadow-surface-sm flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs text-ink-secondary">
                <Terminal className="h-4 w-4 text-brand" />
                <span>ENGINEERING APPROACH</span>
              </div>
              <ScrollWordHighlight
                text={PORTFOLIO_DATA.personal.bio}
                className="text-base sm:text-lg leading-relaxed text-ink"
              />
              <MaskedLineReveal delay={0.1}>
                <p className="text-sm leading-relaxed text-ink-secondary border-l-2 border-brand/40 pl-3.5">
                  &ldquo;{PORTFOLIO_DATA.personal.quote}&rdquo;
                </p>
              </MaskedLineReveal>
            </div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_CONFIG}
              className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-hairline"
            >
              {PROFILE_HIGHLIGHTS.map((stat) => (
                <motion.div
                  key={stat.label}
                  variants={staggerChildren}
                  whileHover={{ y: -2 }}
                  className="rounded-2xl border border-hairline bg-surface-alt p-3.5 transition-colors hover:border-brand/40"
                >
                  <p className="font-mono text-sm sm:text-base font-bold text-ink">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-brand">
                    {stat.label}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-ink-secondary">
                    {stat.sub}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
