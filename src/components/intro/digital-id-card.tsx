'use client';

import React, { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  Wifi,
  RotateCw,
  ArrowRight,
  Github,
  Linkedin,
  Mail,
  ShieldCheck,
  Terminal,
  Sun,
  Moon,
  Waves,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { usePortfolioTheme } from '@/context/theme-context';

interface DigitalIdCardProps {
  onEnter: () => void;
  onSkip: () => void;
  onOpenAquaPass?: () => void;
}

export function DigitalIdCard({ onEnter, onSkip, onOpenAquaPass }: DigitalIdCardProps) {
  const { mode, toggleMode } = usePortfolioTheme();
  const [isFlipped, setIsFlipped] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 200, damping: 22 });
  const springY = useSpring(mouseY, { stiffness: 200, damping: 22 });

  const rotateX = useTransform(springY, [-0.5, 0.5], ['12deg', '-12deg']);
  const rotateY = useTransform(springX, [-0.5, 0.5], ['-12deg', '12deg']);
  const sheenX = useTransform(springX, [-0.5, 0.5], ['0%', '100%']);
  const sheenY = useTransform(springY, [-0.5, 0.5], ['0%', '100%']);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(xPct);
    mouseY.set(yPct);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center px-4 py-10">
      {/* Top Bar: Identity Tag + Mode Toggle + Direct Skip */}
      <div className="mb-8 flex w-full max-w-md items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-secondary">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          PORTFOLIO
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

      {/* 3D Interactive Identity Card */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ perspective: 1200 }}
        className="w-full max-w-[440px]"
      >
        <motion.div
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => setIsFlipped((prev) => !prev)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsFlipped((prev) => !prev);
            }
          }}
          aria-label="Interactive Portfolio Card. Click or press Enter to flip."
          className="relative aspect-[1.586/1] w-full cursor-pointer select-none rounded-3xl"
        >
          {/* ================= FRONT FACE ================= */}
          <div
            style={{ backfaceVisibility: 'hidden' }}
            className="absolute inset-0 overflow-hidden rounded-3xl border border-hairline bg-gradient-to-br from-surface via-surface-alt to-surface p-6 shadow-surface-md"
          >
            {/* Subtle Metallic Texture Overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20 bg-[repeating-linear-gradient(125deg,rgba(128,128,128,0.06)_0px,rgba(128,128,128,0.06)_1px,transparent_1px,transparent_4px)]"
            />

            {/* Dynamic Lighting Reflection */}
            <motion.div
              aria-hidden="true"
              style={{ left: sheenX, top: sheenY }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-brand/15 blur-2xl"
            />

            <div className="relative z-10 flex h-full flex-col justify-between">
              {/* Top Row */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-canvas font-mono text-sm font-bold tracking-tight text-brand shadow-surface-sm">
                    AA
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-secondary">
                      {mode === 'dark' ? 'Black Titanium Pass' : 'Porcelain Titanium Pass'}
                    </p>
                    <p className="text-xs font-semibold text-ink">
                      Software Developer
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-ink-secondary">
                  <Wifi className="h-4 w-4 rotate-90 text-brand" />
                  <RotateCw className="h-3.5 w-3.5 opacity-60" />
                </div>
              </div>

              {/* Middle Row */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="h-9 w-12 rounded-lg border border-hairline bg-gradient-to-br from-slate-200 via-slate-400 to-slate-600 p-1 shadow-inner">
                    <div className="grid h-full w-full grid-cols-3 grid-rows-2 gap-0.5 opacity-60">
                      <span className="rounded-[1px] border border-slate-800/60" />
                      <span className="rounded-[1px] border border-slate-800/60" />
                      <span className="rounded-[1px] border border-slate-800/60" />
                      <span className="rounded-[1px] border border-slate-800/60" />
                      <span className="rounded-[1px] border border-slate-800/60" />
                      <span className="rounded-[1px] border border-slate-800/60" />
                    </div>
                  </div>

                  <div>
                    <h1 className="text-lg font-bold tracking-[0.06em] text-ink sm:text-xl">
                      ARYAN ANAND
                    </h1>
                    <p className="font-mono text-[11px] text-brand">
                      B.Tech CSE • Full-Stack &amp; Cloud
                    </p>
                  </div>
                </div>

                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-hairline bg-canvas shadow-surface-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PORTFOLIO_DATA.personal.avatar}
                    alt="Aryan Anand"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Bottom Row */}
              <div className="flex items-end justify-between border-t border-hairline pt-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
                    Portfolio Serial
                  </p>
                  <p className="font-mono text-xs tracking-widest text-ink">
                    {PORTFOLIO_DATA.personal.card.cardNumber}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 font-mono text-[10px] text-brand">
                  <ShieldCheck className="h-3 w-3" />
                  Tap to Flip
                </span>
              </div>
            </div>
          </div>

          {/* ================= BACK FACE ================= */}
          <div
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            className="absolute inset-0 overflow-hidden rounded-3xl border border-hairline bg-surface p-6 shadow-surface-md"
          >
            <div className="-mx-6 mb-5 h-9 bg-ink/90 border-y border-hairline" />

            <div className="flex h-[calc(100%-3.5rem)] flex-col justify-between">
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between font-mono">
                  <span className="text-ink-secondary">INSTITUTION</span>
                  <span className="text-ink">GCET (AKTU) • 2025–2029</span>
                </div>
                <div className="flex items-center justify-between font-mono">
                  <span className="text-ink-secondary">GITHUB</span>
                  <span className="text-brand">@{PORTFOLIO_DATA.personal.handle}</span>
                </div>
                <div className="flex items-center justify-between font-mono">
                  <span className="text-ink-secondary">LOCATION</span>
                  <span className="text-ink">Jammu / Greater Noida, IN</span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-hairline pt-3">
                <div className="flex items-center gap-2 text-ink-secondary">
                  <Terminal className="h-3.5 w-3.5 text-brand" />
                  <span className="font-mono text-[10px]">VERIFIED DEVELOPER PASS</span>
                </div>
                <div className="flex items-center gap-2 text-ink-secondary">
                  <Github className="h-3.5 w-3.5" />
                  <Linkedin className="h-3.5 w-3.5" />
                  <Mail className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Primary Action */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.45 }}
        className="mt-8 flex flex-col items-center gap-3"
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onEnter}
            className="group inline-flex items-center gap-2.5 rounded-full bg-brand px-7 py-3.5 text-sm font-semibold text-brand-fg shadow-brand-glow transition-all hover:bg-brand-hover hover:scale-[1.03] active:scale-[0.98]"
          >
            <span>ENTER PORTFOLIO</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>

          {onOpenAquaPass && (
            <button
              type="button"
              onClick={onOpenAquaPass}
              className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface/90 px-5 py-3.5 text-sm font-medium text-ink shadow-surface-sm transition-all hover:border-brand/50 hover:text-brand active:scale-[0.98]"
            >
              <Waves className="h-4 w-4 text-brand" />
              <span>Interactive Aqua Pass</span>
            </button>
          )}
        </div>

        <p className="font-mono text-[11px] text-ink-secondary">
          Move cursor for 3D tilt • Click card to inspect credentials
        </p>
      </motion.div>
    </div>
  );
}
