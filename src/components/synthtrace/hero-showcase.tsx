'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Play,
  Pause,
  Activity,
  GitBranch,
  ShieldAlert,
  DollarSign,
  CheckCircle2,
  Terminal,
  Sparkles,
} from 'lucide-react';

interface HeroShowcaseProps {
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

type SidebarTab = 'traces' | 'evaluations' | 'pipelines' | 'drift' | 'cost';

const SIDEBAR_ITEMS: { id: SidebarTab; label: string; icon: React.ElementType; badge?: string }[] = [
  { id: 'traces', label: 'Live Traces', icon: Activity, badge: '1.4M/m' },
  { id: 'evaluations', label: 'Evaluations', icon: CheckCircle2, badge: '99.4%' },
  { id: 'pipelines', label: 'ML Pipelines', icon: GitBranch },
  { id: 'drift', label: 'Drift Alerts', icon: ShieldAlert, badge: '1' },
  { id: 'cost', label: 'Token Ledger', icon: DollarSign },
];

const TRACE_ROWS = [
  { id: 'tr_9f4a21', route: 'rag.synthesizer.v4', model: 'gpt-4o-mini', latency: '41ms', tokens: '1,240', status: '200 OK', ok: true },
  { id: 'tr_9f4a20', route: 'embed.rerank.colbert', model: 'bge-large-v1.5', latency: '18ms', tokens: '512', status: '200 OK', ok: true },
  { id: 'tr_9f4a19', route: 'guardrail.pii.scan', model: 'presidio-onnx', latency: '9ms', tokens: '320', status: '200 OK', ok: true },
  { id: 'tr_9f4a18', route: 'agent.sql.planner', model: 'claude-3-5-sonnet', latency: '312ms', tokens: '2,890', status: 'Fallback', ok: false },
];

const DEMO_SERIES: Record<SidebarTab, { title: string; metric: string; delta: string; subtitle: string; points: string }> = {
  traces: {
    title: 'Global Inference Latency (p99)',
    metric: '42.4 ms',
    delta: '-18.2% vs last 24h',
    subtitle: 'Streaming OpenTelemetry spans across us-east-1 & eu-central-1',
    points: '0,85 45,76 90,80 135,62 180,68 225,52 270,58 315,44 360,38 405,42 450,28 500,22',
  },
  evaluations: {
    title: 'Groundedness & Faithfulness Score',
    metric: '99.42 %',
    delta: '+1.8% after prompt v4.2',
    subtitle: 'Automated LLM-as-a-judge checks on sampled production traffic',
    points: '0,70 45,68 90,65 135,58 180,55 225,48 270,40 315,35 360,28 405,24 450,20 500,16',
  },
  pipelines: {
    title: 'DAG Stage Throughput',
    metric: '14,820 /s',
    delta: '0 failed jobs in 7d',
    subtitle: 'Feature extraction -> Vector upsert -> Cross-encoder rerank',
    points: '0,80 45,60 90,64 135,45 180,50 225,38 270,42 315,30 360,33 405,25 450,21 500,18',
  },
  drift: {
    title: 'Embedding Cosine Drift (KL-Div)',
    metric: '0.034',
    delta: '1 cluster flagged in /support',
    subtitle: 'Real-time distribution monitoring against baseline validation set',
    points: '0,65 45,64 90,60 135,58 180,40 225,22 270,36 315,50 360,55 405,58 450,60 500,62',
  },
  cost: {
    title: 'Net Token Spend (24h Rolling)',
    metric: '$184.20',
    delta: '-34% via Semantic Cache',
    subtitle: 'Per-tenant attribution across OpenAI, Anthropic, and self-hosted vLLM',
    points: '0,30 45,38 90,42 135,48 180,55 225,60 270,64 315,68 360,72 405,76 450,80 500,84',
  },
};

export function HeroShowcase({ onOpenAuth }: HeroShowcaseProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>('traces');
  const [isDemoPlaying, setIsDemoPlaying] = useState(false);

  // Interactive demo mode cycles tabs automatically when toggled
  useEffect(() => {
    if (!isDemoPlaying) return;
    const order: SidebarTab[] = ['traces', 'evaluations', 'pipelines', 'drift', 'cost'];
    const timer = setInterval(() => {
      setActiveTab((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 2400);
    return () => clearInterval(timer);
  }, [isDemoPlaying]);

  const activeData = DEMO_SERIES[activeTab];

  return (
    <section id="top" className="relative overflow-hidden pt-20 pb-24 sm:pt-28 sm:pb-32">
      {/* Soft Radial Electric Indigo Ambient Glow Behind Hero Visual */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[540px] w-[960px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.22)_0%,rgba(99,102,241,0.06)_45%,transparent_75%)] blur-2xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          {/* Announcement Pill Badge */}
          <motion.a
            href="#solutions"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="group mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-[#111114]/90 px-3.5 py-1.5 text-xs font-medium text-indigo-200 shadow-[0_0_24px_rgba(99,102,241,0.18)] transition-all hover:border-indigo-400/50 hover:bg-[#16161b]"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>New: Autonomous Trace &amp; Drift Engine 2.0</span>
            <ArrowRight className="h-3.5 w-3.5 text-indigo-400 transition-transform group-hover:translate-x-0.5" />
          </motion.a>

          {/* High-Impact H1 (max 2 lines, -0.03em tracking) */}
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="text-4xl font-bold tracking-[-0.03em] text-[#FAFAFA] sm:text-6xl lg:text-[64px] lg:leading-[1.06]"
          >
            Observability for production AI{' '}
            <span className="bg-gradient-to-b from-[#FAFAFA] to-[#A1A1AA] bg-clip-text text-transparent">
              and autonomous ML pipelines.
            </span>
          </motion.h1>

          {/* Concise 2-Line Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg"
          >
            Capture sub-millisecond OpenTelemetry spans across every prompt, embedding, and tool call.
            Detect model drift before users notice and replay production traces deterministically.
          </motion.p>

          {/* Dual CTA Cluster */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
          >
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="group inline-flex items-center gap-2 rounded-full bg-[#6366F1] px-6 py-3 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_8px_28px_rgba(99,102,241,0.38)] transition-all hover:bg-indigo-500 active:scale-[0.98]"
            >
              <span>Start Tracing Free</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={() => setIsDemoPlaying((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition-all active:scale-[0.98] ${
                isDemoPlaying
                  ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-200'
                  : 'border-white/[0.1] bg-[#111114] text-[#FAFAFA] hover:border-white/20 hover:bg-[#17171c]'
              }`}
            >
              {isDemoPlaying ? (
                <>
                  <Pause className="h-4 w-4 text-indigo-400" />
                  <span>Pause Live Demo</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 text-indigo-400" />
                  <span>Watch Interactive Demo</span>
                </>
              )}
            </button>
          </motion.div>
        </div>

        {/* Hero Product Showcase: Sleek Framed Window Container */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative mx-auto mt-16 max-w-6xl"
        >
          {/* Ambient glow behind window */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl bg-indigo-500/10 blur-3xl"
          />

          <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114] shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
            {/* Subtle Top-Edge Light Reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent"
            />

            {/* Window Chrome Bar */}
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0d0d10] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>
                <div className="hidden sm:flex items-center gap-2 rounded-md border border-white/[0.06] bg-[#111114] px-2.5 py-1 font-mono text-[11px] text-[#A1A1AA]">
                  <Terminal className="h-3 w-3 text-indigo-400" />
                  <span>synthtrace.app / prod-us-east / llm-router</span>
                </div>
              </div>

              <div className="flex items-center gap-2 font-mono text-[11px] text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>99.98% Ingestion SLA</span>
              </div>
            </div>

            {/* Dashboard Body: 12-Col Grid (Sidebar + Main Telemetry View) */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Sidebar Navigation */}
              <aside className="border-b border-white/[0.08] bg-[#0c0c0f] p-3 lg:col-span-3 lg:border-b-0 lg:border-r">
                <p className="mb-2 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Workspace Views
                </p>
                <div className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
                  {SIDEBAR_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setIsDemoPlaying(false);
                          setActiveTab(item.id);
                        }}
                        className={`flex shrink-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                          isActive
                            ? 'bg-indigo-500/15 text-[#FAFAFA] ring-1 ring-indigo-500/30'
                            : 'text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#FAFAFA]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-indigo-400' : 'text-zinc-500'}`} />
                          <span>{item.label}</span>
                        </span>
                        {item.badge && (
                          <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* Main Telemetry Panel */}
              <div className="p-5 sm:p-6 lg:col-span-9">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Top Metrics Header */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-indigo-400">
                          {activeData.title}
                        </p>
                        <div className="mt-1 flex items-baseline gap-3">
                          <span className="font-mono text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-3xl">
                            {activeData.metric}
                          </span>
                          <span className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 font-mono text-[11px] text-indigo-300">
                            {activeData.delta}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#A1A1AA]">{activeData.subtitle}</p>
                      </div>

                      <div className="flex items-center gap-2 font-mono text-[11px] text-[#A1A1AA]">
                        <span className="rounded-md border border-white/[0.08] bg-[#09090B] px-2.5 py-1">
                          Window: 24h
                        </span>
                        <span className="rounded-md border border-white/[0.08] bg-[#09090B] px-2.5 py-1">
                          OTel v1.28
                        </span>
                      </div>
                    </div>

                    {/* Real-Time SVG Chart */}
                    <div className="mt-5 rounded-xl border border-white/[0.06] bg-[#09090B] p-4">
                      <svg
                        viewBox="0 0 500 100"
                        className="h-28 w-full overflow-visible"
                        aria-label={`${activeData.title} chart`}
                      >
                        <defs>
                          <linearGradient id="synthChartFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        {/* Horizontal grid lines */}
                        <line x1="0" y1="25" x2="500" y2="25" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                        <line x1="0" y1="55" x2="500" y2="55" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                        <line x1="0" y1="85" x2="500" y2="85" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                        {/* Area */}
                        <polygon
                          points={`0,100 ${activeData.points} 500,100`}
                          fill="url(#synthChartFill)"
                        />
                        {/* Line */}
                        <polyline
                          fill="none"
                          stroke="#6366F1"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={activeData.points}
                        />
                      </svg>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Live Trace Waterfall Table */}
                <div className="mt-4 overflow-x-auto rounded-xl border border-white/[0.06] bg-[#09090B]">
                  <table className="w-full text-left font-mono text-[11px]">
                    <thead className="border-b border-white/[0.06] text-zinc-500">
                      <tr>
                        <th className="px-3.5 py-2.5 font-medium">TRACE ID</th>
                        <th className="px-3.5 py-2.5 font-medium">PIPELINE SPAN</th>
                        <th className="px-3.5 py-2.5 font-medium hidden sm:table-cell">MODEL</th>
                        <th className="px-3.5 py-2.5 font-medium">LATENCY</th>
                        <th className="px-3.5 py-2.5 font-medium hidden md:table-cell">TOKENS</th>
                        <th className="px-3.5 py-2.5 font-medium text-right">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {TRACE_ROWS.map((row) => (
                        <tr key={row.id} className="transition-colors hover:bg-white/[0.02]">
                          <td className="px-3.5 py-2.5 text-indigo-300">{row.id}</td>
                          <td className="px-3.5 py-2.5 text-[#FAFAFA]">{row.route}</td>
                          <td className="px-3.5 py-2.5 text-[#A1A1AA] hidden sm:table-cell">{row.model}</td>
                          <td className="px-3.5 py-2.5 text-[#FAFAFA]">{row.latency}</td>
                          <td className="px-3.5 py-2.5 text-[#A1A1AA] hidden md:table-cell">{row.tokens}</td>
                          <td className="px-3.5 py-2.5 text-right">
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] ${
                                row.ok
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                              }`}
                            >
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
