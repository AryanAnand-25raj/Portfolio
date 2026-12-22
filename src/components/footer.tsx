'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, Github, Linkedin, Instagram, Mail, ArrowRight } from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { MagneticWrapper } from '@/components/ui/magnetic-button';
import { XLogoIcon, ThreadsLogoIcon } from '@/components/ui/social-icons';
import { fadeUp, VIEWPORT_CONFIG } from '@/lib/animations';
import { WordMaskReveal } from '@/components/ui/wispr-motion';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <motion.footer
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_CONFIG}
      className="border-t border-hairline bg-canvas pt-16 pb-24 md:pb-12 px-4 transition-colors duration-300"
    >
      <div className="max-w-6xl mx-auto mb-14">
        <div className="relative overflow-hidden rounded-3xl border border-hairline bg-surface p-8 sm:p-10 shadow-surface-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-brand/10 blur-3xl"
          />
          <div className="relative">
            <p className="font-mono text-xs uppercase tracking-wider text-brand mb-2">
              {PORTFOLIO_DATA.personal.status}
            </p>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-ink max-w-2xl">
              <WordMaskReveal
                segments={[
                  { text: 'Open to software engineering internships, hackathon teams, and' },
                  { text: 'open-source collaboration.', accent: true },
                ]}
              />
            </h3>
            <p className="text-sm text-ink-secondary mt-2">
              Reach out at{' '}
              <a
                href={`mailto:${PORTFOLIO_DATA.personal.email}`}
                className="text-brand-highlight underline decoration-brand-highlight/40 hover:text-brand-hover transition-colors"
              >
                {PORTFOLIO_DATA.personal.email}
              </a>{' '}
              or connect on{' '}
              <a
                href={PORTFOLIO_DATA.personal.socials.github}
                target="_blank"
                rel="noreferrer"
                className="text-brand-highlight underline decoration-brand-highlight/40 hover:text-brand-hover transition-colors"
              >
                GitHub
              </a>
              .
            </p>
          </div>

          <MagneticWrapper>
            <a
              href="#contact"
              className="relative shrink-0 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-brand-fg shadow-brand-glow transition-all hover:bg-brand-hover"
            >
              <span>Start Conversation</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </MagneticWrapper>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-hairline">
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-hairline bg-surface font-mono text-xs font-bold text-brand shadow-surface-sm">
              AA
            </span>
            <div>
              <span className="block text-sm font-bold text-ink">
                {PORTFOLIO_DATA.personal.name}
              </span>
              <span className="block font-mono text-[10px] tracking-wider text-brand">
                PORTFOLIO
              </span>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">
            B.Tech CSE undergraduate at Galgotias College of Engineering &amp; Technology (AKTU). Building full-stack web apps, Python ML pipelines, and Linux cloud workflows.
          </p>
        </div>

        <div className="lg:col-span-3 space-y-2.5 font-mono text-xs">
          <p className="text-ink font-semibold uppercase tracking-wider text-[11px]">
            Navigation
          </p>
          <ul className="space-y-2 text-ink-secondary">
            <li><a href="#home" className="text-brand-highlight hover:text-brand-hover transition-colors">01. Home</a></li>
            <li><a href="#about" className="text-brand-highlight hover:text-brand-hover transition-colors">02. About</a></li>
            <li><a href="#stack" className="text-brand-highlight hover:text-brand-hover transition-colors">03. Tech Stack</a></li>
            <li><a href="#projects" className="text-brand-highlight hover:text-brand-hover transition-colors">04. Projects</a></li>
            <li><a href="#journey" className="text-brand-highlight hover:text-brand-hover transition-colors">05. Learning Journey</a></li>
            <li><a href="#contact" className="text-brand-highlight hover:text-brand-hover transition-colors">06. Contact</a></li>
          </ul>
        </div>

        <div className="lg:col-span-2 space-y-2.5 font-mono text-xs">
          <p className="text-ink font-semibold uppercase tracking-wider text-[11px]">
            Core Focus
          </p>
          <ul className="space-y-2 text-ink-secondary">
            <li>React &amp; Next.js</li>
            <li>Node.js &amp; Express</li>
            <li>Python &amp; Scikit-learn</li>
            <li>AWS S3 &amp; Linux</li>
          </ul>
        </div>

        <div className="lg:col-span-3 space-y-3">
          <p className="font-mono text-ink font-semibold uppercase tracking-wider text-[11px]">
            Connect
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={PORTFOLIO_DATA.personal.socials.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="p-2.5 rounded-xl border border-hairline bg-surface text-ink-secondary hover:text-ink hover:border-brand/45 transition-colors"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href={PORTFOLIO_DATA.personal.socials.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="p-2.5 rounded-xl border border-hairline bg-surface text-ink-secondary hover:text-ink hover:border-brand/45 transition-colors"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href={PORTFOLIO_DATA.personal.socials.x}
              target="_blank"
              rel="noreferrer"
              aria-label="X (Twitter)"
              className="p-2.5 rounded-xl border border-hairline bg-surface text-ink-secondary hover:text-ink hover:border-brand/45 transition-colors"
            >
              <XLogoIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href={PORTFOLIO_DATA.personal.socials.threads}
              target="_blank"
              rel="noreferrer"
              aria-label="Threads"
              className="p-2.5 rounded-xl border border-hairline bg-surface text-ink-secondary hover:text-ink hover:border-brand/45 transition-colors"
            >
              <ThreadsLogoIcon className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${PORTFOLIO_DATA.personal.email}`}
              aria-label="Email"
              className="p-2.5 rounded-xl border border-hairline bg-surface text-ink-secondary hover:text-ink hover:border-brand/45 transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>
            <a
              href={PORTFOLIO_DATA.personal.socials.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="p-2.5 rounded-xl border border-hairline bg-surface text-ink-secondary hover:text-ink hover:border-brand/45 transition-colors"
            >
              <Instagram className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="ml-auto p-2.5 rounded-xl border border-hairline bg-surface text-ink-secondary hover:text-ink hover:border-brand/45 transition-colors"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
          <p className="font-mono text-[11px] text-ink-secondary">
            {PORTFOLIO_DATA.personal.location} • {PORTFOLIO_DATA.personal.timezone}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mt-6 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[11px] text-ink-secondary">
        <span>© {new Date().getFullYear()} Aryan Anand. All rights reserved.</span>
        <span>Dual-Mode Design System • Light &amp; Dark</span>
      </div>
    </motion.footer>
  );
}
