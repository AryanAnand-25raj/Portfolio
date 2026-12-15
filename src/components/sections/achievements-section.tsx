'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Award, GraduationCap, Users, Code2, CheckCircle2, ExternalLink } from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';

const TYPE_ICONS = {
  Education: GraduationCap,
  Certification: Award,
  Hackathon: Code2,
  Community: Users,
};

export function AchievementsSection() {
  return (
    <section id="achievements" className="py-24 px-4 max-w-6xl mx-auto scroll-mt-24">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-14"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 font-mono text-xs text-brand mb-4">
          <Award className="w-3.5 h-3.5" />
          <span>05 // ACHIEVEMENTS &amp; COMMUNITY</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink">
          Education, Certifications &amp; Community
        </h2>
        <p className="text-ink-secondary text-sm sm:text-base max-w-xl mt-2">
          Verifiable academic credentials, technical certifications, hackathon builds, and student developer community participation.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {PORTFOLIO_DATA.achievements.map((item, idx) => {
          const Icon = TYPE_ICONS[item.type] || Award;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="flex flex-col justify-between rounded-3xl border border-hairline bg-surface p-6 shadow-surface-sm transition-all duration-300 hover:border-brand/45"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-brand/25 bg-brand/10 text-brand">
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
              </div>

              {item.link && (
                <div className="mt-5 pt-3 border-t border-hairline">
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-brand hover:underline"
                  >
                    <span>Inspect Repository</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
