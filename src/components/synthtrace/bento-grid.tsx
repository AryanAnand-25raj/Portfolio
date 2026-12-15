'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Command,
  ShieldCheck,
  Users,
  Code2,
  Copy,
  Check,
  Search,
  MousePointer2,
} from 'lucide-react';

const SPARKLINE_DATA: Record<'1H' | '24H' | '7D', { p99: string; points: string }> = {
  '1H': { p99: '38ms', points: '0,40 25,35 50,38 75,26 100,29 125,20 150,22 175,14 200,12' },
  '24H': { p99: '42ms', points: '0,44 25,30 50,34 75,38 100,22 125,26 150,18 175,21 200,15' },
  '7D': { p99: '46ms', points: '0,36 25,40 50,28 75,32 100,24 125,28 150,20 175,16 200,18' },
};

const COMMAND_ACTIONS = [
  { cmd: 'Filter p99 > 120ms', shortcut: 'F', result: 'Filtered 18 slow spans in prod-us-east' },
  { cmd: 'Replay failed trace', shortcut: 'R', result: 'Replaying tr_9f4a18 against claude-3-5-sonnet...' },
  { cmd: 'Export OpenTelemetry', shortcut: 'E', result: 'Exported OTLP JSON bundle (2.4 MB)' },
];

const SDK_SNIPPETS = {
  ts: `import { tracePipeline } from '@synthtrace/sdk';\n\nexport const runAgent = tracePipeline('rag-v4', async (ctx) => {\n  return ctx.span('rerank', () => reranker.score(docs));\n});`,
  py: `from synthtrace import observe\n\n@observe(name="rag-v4", capture_tokens=True)\ndef run_agent(query: str):\n    return reranker.score(query)`,
};

export function BentoGridSection() {
  const [timeframe, setTimeframe] = useState<'1H' | '24H' | '7D'>('24H');
  const [cmdQuery, setCmdQuery] = useState('');
  const [cmdStatus, setCmdStatus] = useState('Select a command or press ⌘K');
  const [toggles, setToggles] = useState({
    piiRedaction: true,
    semanticCache: true,
    autoFallback: false,
  });
  const [sdkLang, setSdkLang] = useState<'ts' | 'py'>('ts');
  const [copiedSdk, setCopiedSdk] = useState(false);

  const filteredCommands = COMMAND_ACTIONS.filter((c) =>
    c.cmd.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  const handleCopySdk = () => {
    navigator.clipboard?.writeText(SDK_SNIPPETS[sdkLang]);
    setCopiedSdk(true);
    setTimeout(() => setCopiedSdk(false), 1800);
  };

  return (
    <section id="product" className="py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-indigo-400">
            Platform Architecture
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[#FAFAFA] sm:text-4xl">
            Built for high-throughput AI systems.
          </h2>
          <p className="mt-4 text-base text-[#A1A1AA]">
            Every primitive you need to inspect latency, enforce guardrails, and debug multi-step
            agent workflows without instrumenting boilerplate.
          </p>
        </div>

        {/* Asymmetric 12-Column / 3-Column Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-12">
          {/* Card 1 (7 cols): Live Analytics Sparkline */}
          <div className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-6 transition-colors hover:border-white/[0.15] md:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-xs text-indigo-400">
                  <Activity className="h-4 w-4" />
                  <span>SUB-MILLISECOND CAPTURE</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#FAFAFA]">
                  Real-Time Latency &amp; Drift Telemetry
                </h3>
                <p className="mt-1 text-sm text-[#A1A1AA]">
                  Stream millions of OpenTelemetry spans with zero-allocation ring buffers and instant percentile rollups.
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090B] p-1 font-mono text-[11px]">
                {(['1H', '24H', '7D'] as const).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      timeframe === tf
                        ? 'bg-[#6366F1] text-white'
                        : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-white/[0.06] bg-[#09090B] p-4">
              <div className="mb-2 flex items-center justify-between font-mono text-xs">
                <span className="text-[#A1A1AA]">p99 Inference Latency</span>
                <span className="font-semibold text-[#FAFAFA]">{SPARKLINE_DATA[timeframe].p99}</span>
              </div>
              <svg viewBox="0 0 200 52" className="h-16 w-full overflow-visible" aria-hidden="true">
                <polyline
                  fill="none"
                  stroke="#6366F1"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={SPARKLINE_DATA[timeframe].points}
                />
              </svg>
            </div>
          </div>

          {/* Card 2 (5 cols): Interactive Cmd + K Command Palette */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-6 transition-colors hover:border-white/[0.15] md:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs text-indigo-400">
                <Command className="h-4 w-4" />
                <span>KEYBOARD-FIRST TRIAGE</span>
              </div>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#FAFAFA]">
                Instant Command Palette
              </h3>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                Jump between traces, replay failed prompts, or export OTLP bundles with <kbd className="rounded border border-white/15 bg-[#09090B] px-1.5 py-0.5 font-mono text-[11px] text-[#FAFAFA]">⌘K</kbd>.
              </p>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-white/[0.08] bg-[#09090B]">
              <div className="flex items-center gap-2 border-b border-white/[0.06] px-3 py-2">
                <Search className="h-3.5 w-3.5 text-zinc-500" />
                <input
                  type="text"
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder="Type a command..."
                  aria-label="Filter command palette"
                  className="w-full bg-transparent text-xs text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none"
                />
              </div>
              <div className="divide-y divide-white/[0.04]">
                {filteredCommands.map((item) => (
                  <button
                    key={item.cmd}
                    type="button"
                    onClick={() => setCmdStatus(item.result)}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-xs text-[#A1A1AA] transition-colors hover:bg-indigo-500/10 hover:text-[#FAFAFA]"
                  >
                    <span>{item.cmd}</span>
                    <kbd className="rounded border border-white/10 bg-[#111114] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                      ⌘{item.shortcut}
                    </kbd>
                  </button>
                ))}
              </div>
              <div className="border-t border-white/[0.06] bg-[#111114]/70 px-3 py-1.5 font-mono text-[11px] text-indigo-300">
                {cmdStatus}
              </div>
            </div>
          </div>

          {/* Card 3 (4 cols): Live Toggle Switch Panel */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-6 transition-colors hover:border-white/[0.15] md:col-span-4">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs text-indigo-400">
                <ShieldCheck className="h-4 w-4" />
                <span>AUTONOMOUS GUARDRAILS</span>
              </div>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#FAFAFA]">
                Runtime Policy Switches
              </h3>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                Toggle PII scrubbing, semantic caching, and provider failovers with zero redeployments.
              </p>
            </div>

            <div className="mt-5 space-y-2.5">
              {(
                [
                  { key: 'piiRedaction', label: 'PII Redaction Gate' },
                  { key: 'semanticCache', label: 'Semantic Cache (94% hit)' },
                  { key: 'autoFallback', label: 'Auto-Fallback Routing' },
                ] as const
              ).map((item) => {
                const active = toggles[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="switch"
                    aria-checked={active}
                    onClick={() => setToggles((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
                    className="flex w-full items-center justify-between rounded-xl border border-white/[0.06] bg-[#09090B] px-3.5 py-2.5 text-left transition-colors hover:border-white/[0.14]"
                  >
                    <span className="text-xs font-medium text-[#FAFAFA]">{item.label}</span>
                    <span
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                        active ? 'bg-[#6366F1]' : 'bg-zinc-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                          active ? 'translate-x-4' : 'translate-x-1'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 4 (4 cols): Collaborative User Cursor Tags */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-6 transition-colors hover:border-white/[0.15] md:col-span-4">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs text-indigo-400">
                <Users className="h-4 w-4" />
                <span>MULTIPLAYER DEBUGGING</span>
              </div>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#FAFAFA]">
                Live Trace Annotations
              </h3>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                Pin comments directly onto token spans and debug prompt regressions together in real time.
              </p>
            </div>

            <div className="relative mt-5 h-36 overflow-hidden rounded-xl border border-white/[0.06] bg-[#09090B] p-4">
              <div className="rounded-lg border border-white/[0.08] bg-[#111114] p-2.5 font-mono text-[11px] text-zinc-300">
                span: <span className="text-indigo-300">rag.rerank</span> • 18ms
              </div>

              <motion.div
                animate={{ x: [0, 14, 4, 0], y: [0, -6, 4, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute bottom-9 left-6 flex items-center gap-1"
              >
                <MousePointer2 className="h-3.5 w-3.5 fill-indigo-500 text-indigo-400" />
                <span className="rounded-full bg-[#6366F1] px-2 py-0.5 font-mono text-[10px] font-medium text-white shadow">
                  @maya • &ldquo;Prompt v4 fixed drift&rdquo;
                </span>
              </motion.div>

              <motion.div
                animate={{ x: [0, -10, 6, 0], y: [0, 5, -4, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute right-5 top-14 flex items-center gap-1"
              >
                <MousePointer2 className="h-3.5 w-3.5 fill-emerald-500 text-emerald-400" />
                <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-medium text-white shadow">
                  @devon
                </span>
              </motion.div>
            </div>
          </div>

          {/* Card 5 (4 cols): Zero-Overhead SDK Snippet */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-6 transition-colors hover:border-white/[0.15] md:col-span-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-xs text-indigo-400">
                  <Code2 className="h-4 w-4" />
                  <span>DROP-IN OTEL SDK</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#FAFAFA]">
                  2-Line Instrumentation
                </h3>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090B] p-0.5 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => setSdkLang('ts')}
                  className={`rounded px-2 py-1 ${sdkLang === 'ts' ? 'bg-white/10 text-white' : 'text-zinc-500'}`}
                >
                  TS
                </button>
                <button
                  type="button"
                  onClick={() => setSdkLang('py')}
                  className={`rounded px-2 py-1 ${sdkLang === 'py' ? 'bg-white/10 text-white' : 'text-zinc-500'}`}
                >
                  PY
                </button>
              </div>
            </div>

            <div className="relative mt-5 rounded-xl border border-white/[0.06] bg-[#09090B] p-3.5">
              <button
                type="button"
                onClick={handleCopySdk}
                aria-label="Copy SDK snippet"
                className="absolute right-2.5 top-2.5 rounded-md border border-white/[0.08] bg-[#111114] p-1.5 text-zinc-400 hover:text-white"
              >
                {copiedSdk ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
              <pre className="overflow-x-auto pr-8 font-mono text-[11px] leading-relaxed text-zinc-300">
                <code>{SDK_SNIPPETS[sdkLang]}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
