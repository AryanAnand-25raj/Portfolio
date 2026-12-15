'use client'

import React, { useState } from 'react'
import { Palette, ArrowUpRight } from 'lucide-react'
import { usePortfolioTheme } from '@/context/theme-context'

interface CaseStudy {
  id: string
  name: string
  niche: string
  badge: string
  badgeColor: string
  tagline: string
  description: string
  surface: string
  accent: string
  typography: string
  heroMetrics: { label: string; value: string; change?: string }[]
  bentoHighlights: string[]
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'veloce',
    name: 'Veloce Treasury',
    niche: 'FinTech',
    badge: 'FinTech Light',
    badgeColor: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10',
    tagline: 'Multi-Currency Global Cashflow Engine',
    description: 'Autonomous financial forecasting platform.',
    surface: 'Warm Alabaster (#F8FAFC)',
    accent: 'Emerald Green (#10B981)',
    typography: 'Plus Jakarta Sans',
    heroMetrics: [
      { label: 'Active Treasury', value: '$4.82M USD', change: '+14.2% YoY' },
      { label: 'FX Execution', value: '42ms', change: 'Zero slippage' },
    ],
    bentoHighlights: ['Multi-currency dashboard', 'Instant transfer', 'Progressive disclosure'],
  },
  {
    id: 'synthtrace',
    name: 'SynthTrace',
    niche: 'AI Developer Tool',
    badge: 'Dark Obsidian',
    badgeColor: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10',
    tagline: 'Real-Time Edge Telemetry',
    description: 'AI developer tool for distributed tracing.',
    surface: 'Deep Carbon (#09090B)',
    accent: 'Electric Cyan (#06B6D4)',
    typography: 'Inter Display',
    heroMetrics: [
      { label: 'Global p99', value: '11.4ms', change: '-38% latency' },
      { label: 'Trace Ingestion', value: '1.2M/sec', change: 'High throughput' },
    ],
    bentoHighlights: ['Trace visualizer', 'Code terminal', 'Node graph'],
  },
  {
    id: 'aura',
    name: 'Aura Biometrics',
    niche: 'Health & Wellness',
    badge: 'Editorial',
    badgeColor: 'border-orange-500/30 text-orange-400 bg-orange-500/10',
    tagline: 'Circadian Rhythm',
    description: 'Wellness dashboard with sleep tracking.',
    surface: 'Soft Sand (#F5F3EF)',
    accent: 'Terracotta Coral (#E05A47)',
    typography: 'Editorial Serif',
    heroMetrics: [
      { label: 'Sleep Score', value: '94 / 100', change: 'Optimal REM' },
      { label: 'Recovery Index', value: '88%', change: 'Ready for strain' },
    ],
    bentoHighlights: ['Sleep ring', 'Circadian slider'],
  },
]

export function UiuxShowcaseSection() {
  usePortfolioTheme()
  const [activeCaseId, setActiveCaseId] = useState(CASE_STUDIES[0].id)

  const activeCase = CASE_STUDIES.find((c) => c.id === activeCaseId) || CASE_STUDIES[0]

  // Simple renderers that avoid complex inline JSX
  const metricItems = activeCase.heroMetrics.map((m) => (
    <div key={m.label} className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
      <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wide">
        {m.label}
      </span>
      <p className="text-sm font-bold font-mono text-white mt-1">
        {m.value}
      </p>
      <span className="text-[9px] font-mono text-emerald-400">
        {m.change}
      </span>
    </div>
  ))

  const bentoItems = activeCase.bentoHighlights.map((h, i) => (
    <div
      key={h}
      className="rounded-2xl border border-white/[0.08] p-4 bg-white/[0.035]"
    >
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-500">
          0{i + 1} / COMPONENT
        </span>
        {i === 0 ? (
          <Palette className="w-4 h-4 text-emerald-400" />
        ) : i === 1 ? (
          <i className="fas fa-sliders-h w-4 h-4 text-emerald-400" />
        ) : (
          <i className="fas fa-layers-w w-4 h-4 text-emerald-400" />
        )}
      </div>
      <p className="text-sm text-zinc-200 mt-3 max-w-lg">
        {h}
      </p>
    </div>
  ))

  const workflowSteps = ['Understand the user need', 'Shape the information', 'Refine through interaction'].map(
    (label, i) => (
      <button
        key={label}
        className="w-full text-left p-3 mb-2 rounded-xl border text-xs transition-colors"
      >
        <span className="font-mono mr-2 text-indigo-300">
          0{i + 1}
        </span>
        {label}
      </button>
    )
  )

  return (
    <section id="uiux" className="py-20 px-4 max-w-6xl mx-auto scroll-mt-28">
      <div className="flex flex-col items-center text-center mb-14">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono mb-3">
          <Palette className="w-3.5 h-3.5" />
          <span>FRONTEND ARCHITECTURE & DESIGN SYSTEMS</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Product UI/UX & Design Systems
        </h2>
        <p className="text-zinc-400 text-sm max-w-2xl mt-2 leading-relaxed">
          Three product concepts show how visual systems, information hierarchy, and interaction design come together.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
        {CASE_STUDIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCaseId(c.id)}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-mono transition-all"
          >
            <span>{c.name}</span>
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl bg-white/5">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="flex gap-1.5">
              <i className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <i className="w-2.5 h-2.5 rounded-full bg-amber-300" />
              <i className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </span>
            <span className="ml-2 text-xs font-semibold text-zinc-200">
              {activeCase.name}
            </span>
          </div>
          <span className="text-[10px] font-mono text-emerald-400">
            ● LIVE · JUST UPDATED
          </span>
        </div>
        <div className="grid md:grid-cols-[150px_1fr] min-h-[300px]">
          <aside className="hidden md:flex flex-col gap-1 p-4 border-r border-white/10 text-xs text-zinc-500">
            <span>Overview</span>
            <span>Analytics</span>
            <span>Activity</span>
            <span>Settings</span>
            <div className="mt-auto text-[10px] font-mono">
              WORKSPACE · PERSONAL
            </div>
          </aside>
          <div className="p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
                  Workspace / Overview
                </p>
                <h4 className="text-lg font-bold text-zinc-100 mt-1">
                  Good morning, Alex
                </h4>
              </div>
              <button className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-[10px] text-zinc-300 hover:bg-white/10">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Forecast On
              </button>
            </div>
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5">
              {metricItems}
            </div>
            <div className="grid lg:grid-cols-[1.5fr_1fr] gap-3 mt-3">
              <div className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-zinc-300 font-semibold">
                    Performance overview
                  </span>
                  <span className="text-[9px] font-mono text-zinc-500">
                    LAST 30 DAYS
                  </span>
                </div>
                <div className="h-24 mt-3 relative overflow-hidden">
                  <div className="absolute inset-0 flex flex-col justify-between">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className="border-t border-white/[0.06]" />
                    ))}
                  </div>
                  <svg
                    viewBox="0 0 600 100"
                    preserveAspectRatio="none"
                    className="relative w-full h-full"
                  >
                    <defs>
                      <linearGradient id="uiuxArea" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0" stopColor="#6366f1" stopOpacity=".32" />
                        <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 78 C45 65 60 76 100 58 S160 62 200 40 S260 56 300 32 S360 41 400 22 S460 43 500 18 S560 27 600 8 V100 H0Z"
                      fill="url(#uiuxArea)"
                    />
                    <path
                      d="M0 78 C45 65 60 76 100 58 S160 62 200 40 S260 56 300 32 S360 41 400 22 S460 43 500 18 S560 27 600 8"
                      fill="none"
                      stroke="#818cf8"
                      strokeWidth={2.5}
                    />
                  </svg>
                </div>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3">
                <span className="text-xs text-zinc-300 font-semibold">Quick actions</span>
                <div className="mt-2 space-y-2">
                  <button className="w-full text-left text-[10px] p-2 rounded-lg bg-white/[0.05] text-zinc-300 hover:bg-white/10">
                    + Create report
                  </button>
                  <button className="w-full text-left text-[10px] p-2 rounded-lg bg-white/[0.05] text-zinc-300 hover:bg-white/10">
                    ↗ View activity
                  </button>
                  <div className="flex -space-x-1 pt-1">
                    <span className="w-6 h-6 rounded-full bg-indigo-400 border-2 border-zinc-900" />
                    <span className="w-6 h-6 rounded-full bg-emerald-400 border-2 border-zinc-900" />
                    <span className="ml-2 text-[9px] text-zinc-500 self-center">
                      Team workspace
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
            Product capabilities
          </p>
          <h4 className="text-lg font-bold text-white mt-1">
            Small details, considered systems
          </h4>
          <span className="hidden sm:block text-[10px] text-zinc-500">
            BENTO COMPONENT EXPLORATION
          </span>
          <div className="grid md:grid-cols-3 gap-3">
            {bentoItems}
          </div>
        </div>

        <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-4 rounded-2xl border border-white/[0.08] p-4 sm:p-5 bg-white/[0.025]">
          <div>
            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-3">
              Workflow / 03 steps
            </p>
            {workflowSteps}
          </div>
          <div className="rounded-xl bg-black/20 border border-white/[0.06] p-4 flex flex-col justify-center">
            <span className="text-[9px] font-mono uppercase text-indigo-300">
              Research & intent
            </span>
            <p className="text-sm text-zinc-200 mt-2">
              Map the key user job, context, and moments where the product can reduce friction.
            </p>
            <span className="text-[10px] text-zinc-500 mt-3">
              The interface preview updates with each step of the design process.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
              Base Surface Palette
            </span>
            <p className="text-xs font-mono text-white font-bold mt-1">
              {CASE_STUDIES[0].surface}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
              Primary Accent Color
            </span>
            <p className="text-xs font-mono text-white font-bold mt-1">
              {CASE_STUDIES[0].accent}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
              Typography Hierarchy
            </span>
            <p className="text-xs font-mono text-zinc-300 font-bold mt-1">
              {CASE_STUDIES[0].typography}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
              Spacing & Accessibility
            </span>
            <p className="text-xs font-mono text-zinc-300 font-bold mt-1">
              8pt rhythm · contrast-first · visible focus
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-zinc-400 font-bold block mb-1">
              Core Bento Architecture Callouts:
            </span>
            <ul className="text-xs text-zinc-400 space-y-1">
              {CASE_STUDIES[0].bentoHighlights.map((h, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
          <a
            href={('/case-studies/' + CASE_STUDIES[0].id)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border text-xs font-mono font-semibold transition-all hover:scale-105 text-zinc-400 border-white/10"
          >
            <span>Discuss Prototype</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        <div className="pt-6 border-t border-white/10">
          <div className="rounded-2xl bg-white/5 p-4 text-sm text-zinc-400">
            <strong>
              Midjourney Presentation Prompt:
            </strong> Professional UI/UX website design showcase for
            {CASE_STUDIES[0].name} ({CASE_STUDIES[0].niche}),
            {CASE_STUDIES[0].surface} with {CASE_STUDIES[0].accent} accents,
            Bento grid layout, glassmorphic navigation, electric indigo and violet
            ambient gradients, --ar 16:9 --v 6.1. Use this prompt to generate
            high-resolution Dribbble/Behance presentation mockups for your
            portfolio case study.
          </div>
        </div>
      </div>
    </section>
  )
}