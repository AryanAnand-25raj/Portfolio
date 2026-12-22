'use client';

import React from 'react';
import { Snowflake, Waves } from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { PassSeasonMode, ID_PASS_PHYSICS_CONFIG } from './id-pass-types';

interface IdPassStaticFallbackProps {
  mode: PassSeasonMode;
  crackLevel: number;
  reason?: 'loading' | 'webgl-unavailable' | 'reduced-motion';
  onTapPass?: () => void;
}

/**
 * Accessible, zero-WebGL DOM/CSS fallback tank for Suspense loading,
 * WebGL failure, or low-capability environments.
 */
export function IdPassStaticFallback({
  mode,
  crackLevel,
  reason = 'loading',
  onTapPass,
}: IdPassStaticFallbackProps) {
  const isFrozen = mode === 'frozen';

  return (
    <div
      aria-hidden="true"
      onClick={onTapPass}
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[22px] border border-hairline bg-gradient-to-b from-[#071824] via-[#0a2334] to-[#06121b] p-6 text-slate-100 select-none"
    >
      {/* Subtle underwater light cone */}
      <div
        className="pointer-events-none absolute -top-12 left-1/2 h-64 w-72 -translate-x-1/2 rounded-full blur-3xl transition-colors duration-500"
        style={{
          background: isFrozen
            ? 'radial-gradient(circle, rgba(186,230,253,0.22), transparent 70%)'
            : 'radial-gradient(circle, rgba(45,212,191,0.24), transparent 70%)',
        }}
      />

      {/* Lanyard strap top */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="h-3 w-3 rounded-full border border-teal-300/60 bg-slate-900 shadow" />
        <div className="h-12 w-3 bg-gradient-to-b from-slate-700 via-teal-600/70 to-slate-800 rounded-b-sm" />
        <div className="h-2.5 w-6 rounded-sm border border-slate-400/50 bg-slate-700" />
      </div>

      {/* Hanging static miniature pass */}
      <div
        className="relative z-10 w-56 rounded-2xl border p-4 shadow-2xl transition-all duration-300"
        style={{
          borderColor: isFrozen ? 'rgba(186,230,253,0.55)' : 'rgba(94,234,212,0.35)',
          background: isFrozen
            ? 'linear-gradient(155deg, rgba(18,38,56,0.95), rgba(11,22,34,0.97))'
            : 'linear-gradient(155deg, rgba(15,27,38,0.94), rgba(9,16,24,0.98))',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono text-[10px] tracking-widest text-teal-300">
            {`${PORTFOLIO_DATA.personal.monogram} // AQUA PASS`}
          </span>
          {isFrozen ? (
            <Snowflake className="h-3.5 w-3.5 text-sky-200" />
          ) : (
            <Waves className="h-3.5 w-3.5 text-teal-300" />
          )}
        </div>

        <div className="mb-3 h-28 w-full overflow-hidden rounded-xl border border-white/10 bg-slate-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PORTFOLIO_DATA.personal.avatar}
            alt=""
            className="h-full w-full object-cover object-top"
          />
        </div>

        <p className="text-sm font-bold tracking-tight text-white">
          {PORTFOLIO_DATA.personal.name}
        </p>
        <p className="font-mono text-[10px] text-teal-300/90 mt-0.5">
          B.Tech CSE • Full-Stack &amp; Cloud
        </p>
        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[9px] text-slate-400">
          <span>{PORTFOLIO_DATA.personal.card.cardNumber}</span>
          <span>@{PORTFOLIO_DATA.personal.handle}</span>
        </div>

        {/* SVG ice frost & cracks layer when frozen */}
        {isFrozen && (
          <svg
            viewBox="0 0 220 300"
            className="pointer-events-none absolute inset-0 h-full w-full rounded-2xl"
          >
            <rect
              x="0"
              y="0"
              width="220"
              height="300"
              rx="16"
              fill="rgba(186, 230, 253, 0.14)"
              stroke="rgba(224, 242, 254, 0.55)"
              strokeWidth="3"
            />
            {crackLevel >= 1 && (
              <path
                d="M18 28 L56 66 L44 102 M186 240 L146 202 L162 170"
                fill="none"
                stroke="rgba(224, 242, 254, 0.85)"
                strokeWidth="1.6"
              />
            )}
            {crackLevel >= 2 && (
              <path
                d="M200 44 L152 88 L170 124 M28 260 L78 214 L60 184"
                fill="none"
                stroke="rgba(224, 242, 254, 0.9)"
                strokeWidth="1.8"
              />
            )}
            {crackLevel >= 3 && (
              <path
                d="M56 66 L108 118 L92 162 M152 88 L114 134 L132 176"
                fill="none"
                stroke="rgba(240, 249, 255, 0.95)"
                strokeWidth="2"
              />
            )}
          </svg>
        )}
      </div>

      {/* Subtle status pill */}
      <p className="relative z-10 mt-4 rounded-full border border-white/15 bg-black/40 px-3 py-1 font-mono text-[10px] text-slate-300 backdrop-blur-sm">
        {reason === 'loading' && 'Loading interactive 3D tank…'}
        {reason === 'webgl-unavailable' &&
          (isFrozen
            ? `Static Tank Fallback • Frozen (${crackLevel}/${ID_PASS_PHYSICS_CONFIG.maxCrackLevel} cracks)`
            : 'Static Tank Fallback • Semantic ID Pass Active')}
        {reason === 'reduced-motion' && 'Reduced Motion Tank • Calm Accessible View'}
      </p>
    </div>
  );
}
