'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  GraduationCap,
  Users,
  Code2,
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  Github,
  Linkedin,
  Instagram,
  Terminal,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { WordMaskReveal, MaskedLineReveal } from '@/components/ui/wispr-motion';
import { XLogoIcon, ThreadsLogoIcon } from '@/components/ui/social-icons';
import { EASE_OUT_EXPO, VIEWPORT_CONFIG } from '@/lib/animations';

const TYPE_ICONS = {
  Education: GraduationCap,
  Certification: Award,
  Hackathon: Code2,
  Community: Users,
};

const CODING_AND_SOCIAL_PROFILES = [
  {
    label: 'GitHub',
    handle: `@${PORTFOLIO_DATA.personal.handle}`,
    note: 'Open Source & Repositories',
    href: PORTFOLIO_DATA.personal.socials.github,
    icon: Github,
  },
  {
    label: 'DSA Repository',
    handle: 'ARYAN-ANAND_DSA-REPOSITORY01',
    note: 'LeetCode & Core Algorithms',
    href: 'https://github.com/AryanAnand-25raj/ARYAN-ANAND_DSA-REPOSITORY01',
    icon: Terminal,
  },
  {
    label: 'LinkedIn',
    handle: 'aryan-anand-1837082a0',
    note: 'Education & Experience',
    href: PORTFOLIO_DATA.personal.socials.linkedin,
    icon: Linkedin,
  },
  {
    label: 'X (Twitter)',
    handle: '@Anand_Aryan25',
    note: 'Engineering Updates',
    href: PORTFOLIO_DATA.personal.socials.x,
    icon: XLogoIcon,
  },
  {
    label: 'Threads',
    handle: '@anand_aryan_25',
    note: 'Developer Notes',
    href: PORTFOLIO_DATA.personal.socials.threads,
    icon: ThreadsLogoIcon,
  },
  {
    label: 'Instagram',
    handle: '@Anand_Aryan25',
    note: 'Campus & Build Logs',
    href: PORTFOLIO_DATA.personal.socials.instagram,
    icon: Instagram,
  },
] as const;

export function AchievementsSection() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <section id="achievements" className="py-24 px-4 max-w-6xl mx-auto scroll-mt-24">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_CONFIG}
        className="mb-14"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 font-mono text-xs text-brand mb-4">
          <Award className="w-3.5 h-3.5" />
          <span>05 // ACHIEVEMENTS &amp; COMMUNITY</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink">
          <WordMaskReveal
            segments={[
              { text: 'Education, Certifications &' },
              { text: 'Community', accent: true },
            ]}
          />
        </h2>
        <MaskedLineReveal delay={0.08}>
          <p className="text-ink-secondary text-sm sm:text-base max-w-xl mt-2">
            Verifiable academic credentials, technical certifications, hackathon builds, and student developer community participation.
          </p>
        </MaskedLineReveal>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {PORTFOLIO_DATA.achievements.map((item, idx) => {
          const Icon = TYPE_ICONS[item.type] || Award;
          const isExpanded = expandedId === item.id;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_CONFIG}
              transition={{ duration: 0.4, delay: idx * 0.05, ease: EASE_OUT_EXPO }}
              whileHover={{ y: -4 }}
              className="group flex flex-col justify-between rounded-3xl border border-hairline bg-surface p-6 shadow-surface-sm transition-all duration-300 hover:border-brand/50 hover:shadow-surface-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-brand/25 bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-hairline bg-surface-alt px-2.5 py-0.5 font-mono text-[10px] text-ink-secondary">
                    {item.year}
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-1.5">
                  <span className="rounded-full border border-brand/25 bg-brand/10 px-2.5 py-0.5 font-mono text-[10px] text-brand">
                    {item.badge}
                  </span>
                  {item.verified && (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-success">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified
                    </span>
                  )}
                </div>

                <h3 className="mt-2 text-base sm:text-lg font-bold text-ink">
                  {item.title}
                </h3>
                <p className="font-mono text-xs text-brand mt-0.5">
                  {item.organization}
                </p>
                <p className="mt-3 text-xs sm:text-sm leading-relaxed text-ink-secondary">
                  {item.description}
                </p>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 rounded-2xl border border-hairline bg-canvas-secondary/60 p-3 font-mono text-[11px] text-ink-secondary space-y-1">
                        <p>
                          <span className="text-ink-muted">CATEGORY: </span>
                          <span className="text-ink">{item.type}</span>
                        </p>
                        <p>
                          <span className="text-ink-muted">STATUS: </span>
                          <span className="text-success">
                            {item.verified ? 'Verified Credential' : 'Active'}
                          </span>
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-5 pt-3 border-t border-hairline flex items-center justify-between gap-2">
                {item.link ? (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-brand hover:underline"
                  >
                    <span>Inspect Repository</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="font-mono text-[10px] text-ink-muted">
                    {item.type}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  aria-expanded={isExpanded}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-secondary hover:text-brand transition-colors"
                >
                  <span>{isExpanded ? 'Hide' : 'Details'}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Coding & Developer Profiles Strip */}
      <div className="mt-16 pt-12 border-t border-hairline">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-brand">
              Verified Profiles &amp; Coding Links
            </p>
            <h3 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-ink">
              <WordMaskReveal segments={[{ text: 'Coding & Developer Profiles' }]} />
            </h3>
          </div>
          <span className="inline-flex items-center gap-2 font-mono text-[11px] text-ink-secondary">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
            Active across open source &amp; algorithmic practice
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CODING_AND_SOCIAL_PROFILES.map((profile, idx) => {
            const Icon = profile.icon;
            return (
              <motion.a
                key={profile.label}
                href={profile.href}
                target="_blank"
                rel="noreferrer"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_CONFIG}
                transition={{ duration: 0.35, delay: idx * 0.04, ease: EASE_OUT_EXPO }}
                whileHover={{ y: -3 }}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-hairline bg-surface p-4 shadow-surface-sm transition-all duration-200 hover:border-brand/50 hover:shadow-surface-md"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-hairline bg-surface-alt text-brand transition-transform duration-200 group-hover:scale-105">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink truncate">
                      {profile.label}
                    </p>
                    <p className="font-mono text-[11px] text-brand truncate">
                      {profile.handle}
                    </p>
                    <p className="font-mono text-[10px] text-ink-secondary truncate">
                      {profile.note}
                    </p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
