'use client'

import React from 'react'
import {
  Cpu,
  Server,
  ShieldCheck,
  TrendingUp,
  X,
  Loader2,
} from 'lucide-react'
import { usePortfolioTheme } from '@/context/theme-context'
import { CASE_STUDIES } from '@/components/sections/uiux-showcase-section'

export function SynthTraceCaseStudyPage() {
  usePortfolioTheme()
  const activeCase = CASE_STUDIES.find((c) => c.id === 'synthtrace') || CASE_STUDIES[0]

  return (
    <section id="case-studies" className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* 1. THE HERO SHOWCASE */}
        <div className="mb-16">
          <div className="rounded-3xl bg-zinc-900 border border-white/10 p-8 sm:p-12 md:p-16 flex flex-col sm:flex-row items-center gap-6 border-t border-white/10">
            <div>
              <span className={`inline-block text-[11px] font-mono px-3 py-1 rounded-full border mb-3 ${activeCase.badgeColor}`}>
                {activeCase.badge}
              </span>
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight mb-4">
                SynthTrace
              </h1>
              <p className="text-zinc-400 text-lg sm:text-base leading-relaxed mb-6">
                AI Developer Tool & Distributed Tracing
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs font-mono text-zinc-400 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                  {activeCase.niche}
                </span>
              </div>
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-3">
                <Loader2 className="w-8 h-8 text-cyan-400" />
                <span className="text-cyan-400 text-sm">Live Trace</span>
              </div>
              <div className="flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-cyan-400" />
                <span className="text-cyan-400 text-sm">High Performance</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-cyan-400" />
                <span className="text-cyan-400 text-sm">Secure Tracing</span>
              </div>
              <div className="flex items-center gap-3">
                <X className="w-8 h-8 text-cyan-400" />
                <span className="text-cyan-400 text-sm">Distributed</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. CORE COMPONENTS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="group rounded-2xl bg-zinc-800 border border-white/10 p-6 hover:border-white/20 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <Cpu className="w-6 h-6 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
              <h3 className="font-medium text-white">Trace Visualizer</h3>
            </div>
            <p className="text-zinc-400 text-sm">Interactive waterfall trace visualization with millisecond precision.</p>
          </div>
          <div className="group rounded-2xl bg-zinc-800 border border-white/10 p-6 hover:border-white/20 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <Server className="w-6 h-6 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
              <h3 className="font-medium text-white">Node Graph</h3>
            </div>
            <p className="text-zinc-400 text-sm">Directed graph showing distributed microservice hops.</p>
          </div>
          <div className="group rounded-2xl bg-zinc-800 border border-white/10 p-6 hover:border-white/20 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <ShieldCheck className="w-6 h-6 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
              <h3 className="font-medium text-white">Code Terminal</h3>
            </div>
            <p className="text-zinc-400 text-sm">Live code terminal with copy-to-clipboard micro-animations.</p>
          </div>
        </div>

        {/* 3. KEY METRICS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <div className="rounded-xl bg-zinc-800/50 border border-white/10 p-4">
            <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wide">Global p99</p>
            <p className="text-2xl font-bold text-white">11.4ms</p>
            <p className="text-[9px] font-mono text-cyan-400">-38% latency</p>
          </div>
          <div className="rounded-xl bg-zinc-800/50 border border-white/10 p-4">
            <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wide">Trace Ingestion</p>
            <p className="text-2xl font-bold text-white">1.2M/sec</p>
            <p className="text-[9px] font-mono text-cyan-400">High throughput</p>
          </div>
          <div className="rounded-xl bg-zinc-800/50 border border-white/10 p-4">
            <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wide">Token Efficiency</p>
            <p className="text-2xl font-bold text-white">94.8%</p>
            <p className="text-[9px] font-mono text-cyan-400">Compressed</p>
          </div>
          <div className="rounded-xl bg-zinc-800/50 border border-white/10 p-4">
            <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wide">Uptime</p>
            <p className="text-2xl font-bold text-white">99.999%</p>
            <p className="text-[9px] font-mono text-cyan-400">Continuous</p>
          </div>
        </div>

        {/* 4. USE CASES */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          <div className="rounded-2xl bg-zinc-800 border border-white/10 p-6">
            <p className="text-zinc-400 text-sm mb-4">Distributed Tracing</p>
            <p className="text-zinc-300 font-medium">Trace requests across microservice boundaries</p>
          </div>
          <div className="rounded-2xl bg-zinc-800 border border-white/10 p-6">
            <p className="text-zinc-400 text-sm mb-4">LLM Observability</p>
            <p className="text-zinc-300 font-medium">Monitor token usage and response quality</p>
          </div>
          <div className="rounded-2xl bg-zinc-800 border border-white/10 p-6">
            <p className="text-zinc-400 text-sm mb-4">Microservice Debugging</p>
            <p className="text-zinc-300 font-medium">Quickly identify performance bottlenecks</p>
          </div>
        </div>

        {/* 5. CALL-TO-ACTION */}
        <div className="mt-16 rounded-3xl bg-zinc-900 border border-white/10 p-8 text-center">
          <p className="text-zinc-400 text-sm mb-4">Start monitoring your AI pipelines</p>
          <a href="/case-studies/" className="inline-block px-6 py-3 rounded-xl bg-cyan-600/20 text-cyan-300 font-medium hover:bg-cyan-600/30 transition-colors">
            Explore Full Case Study
          </a>
        </div>
      </div>
    </section>
  )
}