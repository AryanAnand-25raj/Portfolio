'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  Moon,
  Sun,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { usePortfolioTheme } from '@/context/theme-context';
import {
  ID_PASS_INSPIRATION_URL,
  PassSeasonMode,
} from '@/components/id-pass/id-pass-types';
import { IdPassTankStage } from '@/components/id-pass/id-pass-section';

interface DigitalIdCardProps {
  onEnter: () => void;
  onSkip: () => void;
}

export function DigitalIdCard({ onEnter, onSkip }: DigitalIdCardProps) {
  const { mode, toggleMode } = usePortfolioTheme();
  const [seasonMode, setSeasonMode] = useState<PassSeasonMode>('underwater');
  const [crackLevel, setCrackLevel] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState(
    'Interactive underwater credit-card ID pass ready.'
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const handleSeasonChange = useCallback(
    (nextMode: PassSeasonMode, nextCrack: number, message: string) => {
      setSeasonMode(nextMode);
      setCrackLevel(nextCrack);
      setLiveAnnouncement(message);
    },
    []
  );

  return (
    <section
      id="id-pass"
      aria-labelledby="id-pass-title"
      className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center px-4 py-8"
    >
      {/* Semantic DOM identity for screen readers & zero-WebGL accessibility */}
      <div className="sr-only">
        <h1 id="id-pass-title">
          {PORTFOLIO_DATA.personal.name} — {PORTFOLIO_DATA.personal.role}
        </h1>
        <p>{PORTFOLIO_DATA.personal.title}</p>
        <p>Serial: {PORTFOLIO_DATA.personal.card.cardNumber}</p>
        <p>Status: {PORTFOLIO_DATA.personal.status}</p>
      </div>
      <span className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </span>

      {/* Minimal Top Bar: Brand Tag + Theme Switch + Direct Skip */}
      <div className="mb-5 flex w-full max-w-2xl items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-secondary">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          PORTFOLIO // ID PASS
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMode}
            aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
            className="inline-flex items-center justify-center rounded-full border border-hairline bg-surface/90 p-2 text-ink-secondary shadow-surface-sm transition-colors hover:border-brand/50 hover:text-ink"
          >
            {mode === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface/90 px-3.5 py-1.5 font-mono text-[11px] text-ink-secondary shadow-surface-sm transition-colors hover:border-brand/50 hover:text-ink"
          >
            <span>Skip Intro</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Centered Single-Stage Interactive Underwater Credit Card ID Pass */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl"
      >
        <IdPassTankStage
          seasonMode={seasonMode}
          crackLevel={crackLevel}
          reducedMotion={reducedMotion}
          onSeasonChange={handleSeasonChange}
        />
      </motion.div>

      {/* Primary Action + Minimal Accessible Links (No Credentials Panel) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.45 }}
        className="mt-6 flex flex-col items-center gap-3.5 text-center"
      >
        <button
          type="button"
          onClick={onEnter}
          className="group inline-flex items-center gap-2.5 rounded-full bg-brand px-8 py-3.5 text-sm font-semibold text-brand-fg shadow-brand-glow transition-all hover:bg-brand-hover hover:scale-[1.03] active:scale-[0.98]"
        >
          <span>ENTER PORTFOLIO</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>

        <nav aria-label="Primary developer links" className="flex flex-wrap items-center justify-center gap-3 font-mono text-[11px] text-ink-secondary">
          <a
            href={PORTFOLIO_DATA.personal.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-brand transition-colors"
          >
            <Github className="h-3.5 w-3.5" />
            <span>GitHub</span>
          </a>
          <span aria-hidden="true">•</span>
          <a
            href={PORTFOLIO_DATA.personal.socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-brand transition-colors"
          >
            <Linkedin className="h-3.5 w-3.5" />
            <span>LinkedIn</span>
          </a>
          <span aria-hidden="true">•</span>
          <a
            href={`mailto:${PORTFOLIO_DATA.personal.email}`}
            className="inline-flex items-center gap-1 hover:text-brand transition-colors"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Email</span>
          </a>
          <span aria-hidden="true">•</span>
          <a
            href={ID_PASS_INSPIRATION_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-brand-highlight underline decoration-brand-highlight/40 hover:text-brand-hover"
          >
            <span>Inspiration Reel</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </nav>
      </motion.div>
    </section>
  );
}
