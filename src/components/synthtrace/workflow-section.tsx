'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, ShieldAlert, RotateCcw, CheckCircle2 } from 'lucide-react';

interface StepSpec {
  id: string;
  number: string;
  title: string;
  summary: string;
  icon: React.ElementType;
  previewTitle: string;
  code: string;
  metrics: { label: string; value: string }[];
}

const STEPS: StepSpec[] = [
  {
    id: 'instrument',
    number: '01',
    title: 'Instrument in 30 Seconds',
    summary:
      'Attach our OpenTelemetry-native middleware to OpenAI, Anthropic, Gemini, or self-hosted vLLM endpoints with zero schema changes.',
    icon: Terminal,
    previewTitle: 'OTLP Collector • Live Span Stream',
    code: `$ npx @synthtrace/cli init --framework nextjs\n✓ Detected app/api/chat/route.ts\n✓ Connected OTLP exporter -> edge-us-east.synthtrace.app`,
    metrics: [
      { label: 'SDK Overhead', value: '< 0.4ms' },
      { label: 'Protocol', value: 'OTel gRPC' },
      { label: 'Auto-Redaction', value: 'Enabled' },
    ],
  },
  {
    id: 'evaluate',
    number: '02',
    title: 'Evaluate & Catch Drift',
    summary:
      'Run deterministic assertions and LLM-as-a-judge checks on sampled traffic to catch cosine drift, hallucinations, and latency spikes.',
    icon: ShieldAlert,
    previewTitle: 'Drift Monitor • Support RAG Cluster',
    code: `[ALERT] Cosine distance shifted +0.14 on /api/support\n├─ Groundedness: 91.2% (Threshold: 95.0%)\n└─ Root cause: Stale chunk index in embeddings_v3`,
    metrics: [
      { label: 'Hallucination Rate', value: '0.3%' },
      { label: 'Eval Coverage', value: '100% Async' },
      { label: 'Alert Latency', value: '1.8s' },
    ],
  },
  {
    id: 'replay',
    number: '03',
    title: 'Replay & Ship Fixes',
    summary:
      'Fork any production trace into a sandbox, swap prompts or models side by side, and verify regression metrics before merging.',
    icon: RotateCcw,
    previewTitle: 'Deterministic Replay • Diff Comparison',
    code: `Replay tr_9f4a18 (100 prod inputs)\n├─ Baseline (v4.1): p99 312ms • Cost $0.014/req\n└─ Candidate (v4.2): p99 44ms  • Cost $0.003/req (-78%)`,
    metrics: [
      { label: 'Latency Delta', value: '-85.9%' },
      { label: 'Pass Rate', value: '100 / 100' },
      { label: 'Cost Saved', value: '$410 / day' },
    ],
  },
];

export function WorkflowSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STEPS[activeIndex];

  return (
    <section id="solutions" className="border-t border-white/[0.08] py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-indigo-400">
            End-to-End Workflow
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[#FAFAFA] sm:text-4xl">
            From blind AI logs to deterministic engineering.
          </h2>
        </div>

        {/* Split-Screen 2-Column Layout */}
        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Clickable Vertical Tabs */}
          <div className="space-y-3 lg:col-span-5" role="tablist" aria-label="Workflow steps">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full rounded-2xl border p-5 text-left transition-all ${
                    isSelected
                      ? 'border-indigo-500/40 bg-[#111114] shadow-[0_0_30px_rgba(99,102,241,0.12)]'
                      : 'border-white/[0.06] bg-transparent hover:border-white/[0.12] hover:bg-[#111114]/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border font-mono text-xs font-semibold ${
                        isSelected
                          ? 'border-indigo-500/40 bg-indigo-500/15 text-indigo-300'
                          : 'border-white/[0.08] bg-[#111114] text-[#A1A1AA]'
                      }`}
                    >
                      {step.number}
                    </span>
                    <div className="flex items-center gap-2">
                      <Icon className={`h-4 w-4 ${isSelected ? 'text-indigo-400' : 'text-zinc-500'}`} />
                      <h3 className="text-base font-semibold text-[#FAFAFA]">{step.title}</h3>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">{step.summary}</p>
                </button>
              );
            })}
          </div>

          {/* Right Column: Dynamic Preview State */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114] p-6 sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent"
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                    <span className="font-mono text-xs text-indigo-300">{current.previewTitle}</span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Active State
                    </span>
                  </div>

                  <div className="mt-5 rounded-xl border border-white/[0.06] bg-[#09090B] p-4 sm:p-5">
                    <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-zinc-200">
                      <code>{current.code}</code>
                    </pre>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {current.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="rounded-xl border border-white/[0.06] bg-[#09090B] p-3.5"
                      >
                        <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                          {m.label}
                        </p>
                        <p className="mt-1 font-mono text-lg font-semibold text-[#FAFAFA]">
                          {m.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
