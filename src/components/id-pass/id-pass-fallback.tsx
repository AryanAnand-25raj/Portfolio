'use client';

import React from 'react';
import { ShieldCheck, Snowflake, Wifi } from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { usePortfolioTheme } from '@/context/theme-context';
import { PassSeasonMode, ID_PASS_PHYSICS_CONFIG } from './id-pass-types';

interface IdPassStaticFallbackProps {
  mode: PassSeasonMode;
  crackLevel: number;
  reason?: 'loading' | 'webgl-unavailable' | 'reduced-motion';
  rear?: boolean;
  onFlip?: () => void;
  onTapPass?: () => void;
}

/**
 * Accessible zero-WebGL credit-card tank fallback for Suspense loading,
 * WebGL failures, or low-capability environments.
 */
export function IdPassStaticFallback({
  mode,
  crackLevel,
  reason = 'loading',
  rear, onFlip, onTapPass,
}: IdPassStaticFallbackProps) {
  const { mode: themeMode } = usePortfolioTheme();
  const isFrozen = mode === 'frozen';

  return (
    <div
      aria-hidden="true"
      onClick={onTapPass}
      onDoubleClick={onFlip}
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[22px] border border-hairline bg-gradient-to-b from-[#071824] via-[#0a2334] to-[#06121b] p-5 text-slate-100 select-none"
    >
      {/* Subtle underwater light cone */}
      <div
        className="pointer-events-none absolute -top-14 left-1/2 h-72 w-80 -translate-x-1/2 rounded-full blur-3xl transition-colors duration-500"
        style={{
          background: isFrozen
            ? 'radial-gradient(circle, rgba(186,230,253,0.24), transparent 70%)'
            : 'radial-gradient(circle, rgba(45,212,191,0.24), transparent 70%)',
        }}
      />

      {/* Lanyard strap top */}
      <div className="relative z-10 flex flex-col items-center -mb-1">
        <div className="h-3 w-3 rounded-full border border-teal-300/60 bg-slate-900 shadow" />
        <div className="h-14 w-3.5 bg-gradient-to-b from-slate-700 via-teal-600/75 to-slate-800 rounded-b-sm" />
        <div className="h-2.5 w-8 rounded-sm border border-slate-400/50 bg-slate-700" />
      </div>

      {/* Hanging Credit-Card Style Pass (matches existing Titanium Pass) */}
      <div className="relative z-10 aspect-[1.586/1] w-full max-w-[360px] overflow-hidden rounded-3xl border border-hairline bg-gradient-to-br from-surface via-surface-alt to-surface p-5 shadow-2xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 bg-[repeating-linear-gradient(125deg,rgba(128,128,128,0.06)_0px,rgba(128,128,128,0.06)_1px,transparent_1px,transparent_4px)]"
        />

        {rear ? <div className="pt-2 text-ink">
          <div className="-mx-5 h-10 bg-zinc-950" />
          <p className="mt-5 bg-white/70 p-2 text-right font-mono text-xs text-zinc-900">{PORTFOLIO_DATA.personal.card.cardNumber}</p>
          <p className="mt-3 font-mono text-xs">AA // PORTFOLIO</p>
        </div> : <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-hairline bg-canvas font-mono text-xs font-bold text-brand">
                {PORTFOLIO_DATA.personal.monogram}
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-secondary">
                  {themeMode === 'dark' ? 'Black Titanium Pass' : 'Porcelain Titanium Pass'}
                </p>
                <p className="text-xs font-semibold text-ink">
                  {PORTFOLIO_DATA.personal.role}
                </p>
              </div>
            </div>
            {isFrozen ? (
              <Snowflake className="h-4 w-4 text-sky-400" />
            ) : (
              <Wifi className="h-4 w-4 rotate-90 text-brand" />
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-8 w-10 rounded-lg border border-hairline bg-gradient-to-br from-slate-200 via-slate-400 to-slate-600 p-1 shadow-inner" />
              <div>
                <p className="text-base font-bold tracking-[0.06em] text-ink">
                  ARYAN ANAND
                </p>
                <p className="font-mono text-[10px] text-brand">
                  B.Tech CSE • Full-Stack &amp; Cloud
                </p>
              </div>
            </div>
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-hairline bg-canvas">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PORTFOLIO_DATA.personal.avatar}
                alt=""
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="flex items-end justify-between border-t border-hairline pt-2.5">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-wider text-ink-secondary">
                Portfolio Serial
              </p>
              <p className="font-mono text-[11px] tracking-widest text-ink">
                {PORTFOLIO_DATA.personal.card.cardNumber}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 font-mono text-[9px] text-brand">
              <ShieldCheck className="h-3 w-3" />
              Developer Pass
            </span>
          </div>
        </div>}

        {/* SVG ice frost & cracks layer when frozen */}
        {isFrozen && (
          <svg
            viewBox="0 0 360 227"
            className="pointer-events-none absolute inset-0 h-full w-full rounded-3xl"
          >
            <rect
              x="0"
              y="0"
              width="360"
              height="227"
              rx="24"
              fill="rgba(186, 230, 253, 0.16)"
              stroke="rgba(224, 242, 254, 0.55)"
              strokeWidth="3"
            />
            {crackLevel >= 1 && (
              <path
                d="M24 26 L76 62 L62 104 M330 198 L272 162 L290 128"
                fill="none"
                stroke="rgba(224, 242, 254, 0.85)"
                strokeWidth="1.8"
              />
            )}
            {crackLevel >= 2 && (
              <path
                d="M336 32 L268 74 L288 112 M34 198 L108 154 L88 122"
                fill="none"
                stroke="rgba(224, 242, 254, 0.9)"
                strokeWidth="2"
              />
            )}
            {crackLevel >= 3 && (
              <path
                d="M76 62 L166 112 L148 156 M268 74 L194 122 L212 168"
                fill="none"
                stroke="rgba(240, 249, 255, 0.95)"
                strokeWidth="2.2"
              />
            )}
            {crackLevel >= 4 && <path d="M148 156L194 122L166 112L190 48" fill="none" stroke="white" strokeWidth="2"/>}
          </svg>
        )}
      </div>

      {/* Subtle status pill */}
      <p className="sr-only relative z-10 mt-4 rounded-full border border-white/15 bg-black/45 px-3 py-1 font-mono text-[10px] text-slate-300 backdrop-blur-sm">
        {reason === 'loading' && 'Loading interactive 3D pass…'}
        {reason === 'webgl-unavailable' &&
          (isFrozen
            ? `Static Tank Fallback • Frozen (${crackLevel}/${ID_PASS_PHYSICS_CONFIG.maxCrackLevel} cracks)`
            : 'Static Tank Fallback • Credit Pass Active')}
        {reason === 'reduced-motion' && 'Reduced Motion Tank • Calm Accessible View'}
      </p>
    </div>
  );
}
