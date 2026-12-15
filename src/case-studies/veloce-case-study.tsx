'use client'

import React from 'react'
import {
  DollarSign,
  ShieldCheck,
  AlertCircle,
  TrendingUp,
  X,
  Loader2,
} from 'lucide-react'
import { usePortfolioTheme } from '@/context/theme-context'
import { CASE_STUDIES } from '@/components/sections/uiux-showcase-section'

export function VeloceCaseStudyPage() {
  usePortfolioTheme()
  const activeCase = CASE_STUDIES.find((c) => c.id === 'veloce') || CASE_STUDIES[0]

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
                Veloce Treasury
              </h1>
              <p className="text-zinc-400 text-lg sm:text-base leading-relaxed mb-6">
                FinTech & Autonomous Wealth Management
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs font-mono text-zinc-400 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                  {activeCase.niche}
                </span>
              </div>
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-3">
                <Loader2 className="w-8 h-8 text-emerald-400" />
                <span className="text-emerald-400 text-sm">Real-time</span>
              </div>
              <div className="flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-emerald-400" />
                <span className="text-emerald-400 text-sm">+14.2% YoY</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-emerald-400" />
                <span className="text-emerald-400 text-sm">SOC2 Compliant</span>
              </div>
              <div className="flex items-center gap-3">
                <X className="w-8 h-8 text-emerald-400" />
                <span className="text-emerald-400 text-sm">Multi-currency</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. FINTECH FEATURES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="group rounded-2xl bg-zinc-800 border border-white/10 p-6 hover:border-white/20 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <DollarSign className="w-6 h-6 text-emerald-400 group-hover:text-emerald-300 transition-colors" />
              <h3 className="font-medium text-white">Multi-Currency</h3>
            </div>
            <p className="text-zinc-400 text-sm">Manage currencies worldwide with instant conversion.</p>
          </div>
          <div className="group rounded-2xl bg-zinc-800 border border-white/10 p-6 hover:border-white/20 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <ShieldCheck className="w-6 h-6 text-emerald-400 group-hover:text-emerald-300 transition-colors" />
              <h3 className="font-medium text-white">SOC2 Type II</h3>
            </div>
            <p className="text-zinc-400 text-sm">Verified compliance and security standards.</p>
          </div>
          <div className="group rounded-2xl bg-zinc-800 border border-white/10 p-6 hover:border-white/20 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <AlertCircle className="w-6 h-6 text-emerald-400 group-hover:text-emerald-300 transition-colors" />
              <h3 className="font-medium text-zero slippage">Zero Slippage</h3>
            </div>
            <p className="text-zinc-400 text-sm">Instant FX execution with no slippage.</p>
          </div>
        </div>

        {/* 3. KEY METRICS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <div className="rounded-xl bg-zinc-800/50 border border-white/10 p-4">
            <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wide">Active Treasury</p>
            <p className="text-2xl font-bold text-white">$4.82M USD</p>
            <p className="text-[9px] font-mono text-emerald-400">+14.2% YoY</p>
          </div>
          <div className="rounded-xl bg-zinc-800/50 border border-white/10 p-4">
            <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wide">FX Execution</p>
            <p className="text-2xl font-bold text-white">42ms</p>
            <p className="text-[9px] font-mono text-emerald-400">Zero slippage</p>
          </div>
          <div className="rounded-xl bg-zinc-800/50 border border-white/10 p-4">
            <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wide">Yield Rate</p>
            <p className="text-2xl font-bold text-white">5.24% APY</p>
            <p className="text-[9px] font-mono text-emerald-400">Autonomous</p>
          </div>
          <div className="rounded-xl bg-zinc-800/50 border border-white/10 p-4">
            <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wide">Compliance</p>
            <p className="text-2xl font-bold text-white">SOC2 Type II</p>
            <p className="text-[9px] font-mono text-emerald-400">Verified</p>
          </div>
        </div>

        {/* 4. BUSINESS INTELLIGENCE */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          <div className="rounded-2xl bg-zinc-800 border border-white/10 p-6">
            <p className="text-zinc-400 text-sm mb-4">Global Cashflow</p>
            <p className="text-zinc-300 font-engineer">Manage treasury across time zones and regions</p>
          </div>
          <div className="rounded-2xl bg-zinc-800 border border-white/10 p-6">
            <p className="text-zinc-400 text-sm mb-4">Instant Transfers</p>
            <p className="text-zinc-300 font-medium">Instant slide-out transfer drawer</p>
          </div>
          <div className="rounded-2xl bg-zinc-800 border border-white/10 p-6">
            <p className="text-zinc-400 text-sm mb-4">Progressive Disclosure</p>
            <p className="text-zinc-300 font-medium">Layered information architecture</p>
          </div>
        </div>

        {/* 5. CALL-TO-ACTION */}
        <div className="mt-16 rounded-3xl bg-zinc-900 border border-white/10 p-8 text-center">
          <p className="text-zinc-400 text-sm mb-4">Connect with our team</p>
          <a href="/case-studies/" className="inline-block px-6 py-3 rounded-xl border border-white/10 text-zinc-300 font-medium hover:bg-white/10 transition-colors">
            Discuss Prototype
          </a>
        </div>
      </div>
    </section>
  )
}