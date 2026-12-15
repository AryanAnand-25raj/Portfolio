'use client'

import React from 'react'
import {
  Layers,
  Palette,
  Calendar,
  Moon,
  Sun,
} from 'lucide-react'
import { usePortfolioTheme } from '@/context/theme-context'
import { CASE_STUDIES } from '@/components/sections/uiux-showcase-section'

export function AuraCaseStudyPage() {
  usePortfolioTheme()
  const activeCase = CASE_STUDIES.find((c) => c.id === 'aura') || CASE_STUDIES[0]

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
                Aura Biometrics
              </h1>
              <p className="text-zinc-400 text-lg sm:text-base leading-relaxed mb-6">
                Modern Health & Editorial Wellness App
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs font-mono text-zinc-400 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                  {activeCase.niche}
                </span>
              </div>
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-3">
                <Moon className="w-8 h-8 text-zinc-400" />
                <span className="text-zinc-400 text-sm">Moon Mode</span>
              </div>
              <div className="flex items-center gap-3">
                <Sun className="w-8 h-8 text-zinc-400" />
                <span className="text-zinc-400 text-sm">Sun Mode</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. FEATURES GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="group rounded-2xl bg-zinc-800 border border-white/10 p-6 hover:border-white/20 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <Layers className="w-6 h-6 text-emerald-400 group-hover:text-emerald-300 transition-colors" />
              <h3 className="font-medium text-white">Sleep Tracking</h3>
            </div>
            <p className="text-zinc-400 text-sm">Monitor your sleep cycles, duration, and quality throughout the night.</p>
          </div>
          <div className="group rounded-2xl bg-zinc-800 border border-white/10 p-6 hover:border-white/20 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <Palette className="w-6 h-6 text-emerald-400 group-hover:text-emerald-300 transition-colors" />
              <h3 className="font-medium text-white">Heart Rate</h3>
            </div>
            <p className="text-zinc-400 text-sm">Real-time heart rate monitoring with alerts for irregular patterns.</p>
          </div>
          <div className="group rounded-2xl bg-zinc-800 border border-white/10 p-6 hover:border-white/20 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <Calendar className="w-6 h-6 text-emerald-400 group-hover:text-emerald-300 transition-colors" />
              <h3 className="font-medium text-white">Recovery Score</h3>
            </div>
            <p className="text-zinc-400 text-sm">Daily recovery and readiness scoring based on biometric data.</p>
          </div>
        </div>

        {/* 3. BIOMETRIC CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="rounded-2xl bg-zinc-800 border border-white/10 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider">HRV</span>
              <span className="text-2xl font-bold text-white">64 ms</span>
            </div>
            <p className="text-zinc-400 text-sm">Heart Rate Variability baseline</p>
          </div>
          <div className="rounded-2xl bg-zinc-800 border border-white/10 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider">Sleep Score</span>
              <span className="text-2xl font-bold text-white">94/100</span>
            </div>
            <p className="text-zinc-400 text-sm">Nightly sleep quality assessment</p>
          </div>
          <div className="rounded-2xl bg-zinc-800 border border-white/10 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider"> circadian</span>
              <span className="text-2xl font-bold text-white">Peak Focus</span>
            </div>
            <p className="text-zinc-400 text-sm">Circadian rhythm phase tracking</p>
          </div>
        </div>

        {/* 4. VISUALIZATIONS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          <div className="rounded-2xl bg-zinc-800 border border-white/10 p-6">
            <p className="text-zinc-400 text-sm mb-4">Circadian Rhythm Pattern</p>
            <div className="h-64 rounded-xl bg-zinc-700 border border-white/10 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/20 via-transparent to-transparent"></div>
            </div>
          </div>
          <div className="rounded-2xl bg-zinc-800 border border-white/10 p-6">
            <p className="text-zinc-400 text-sm mb-4">Heart Rate Variability</p>
            <div className="h-64 rounded-xl bg-zinc-700 border border-white/10 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/20 via-purple-500/20 to-pink-500/20"></div>
            </div>
          </div>
          <div className="rounded-2xl bg-zinc-800 border border-white/10 p-6">
            <p className="text-zinc-400 text-sm mb-4">Sleep Stage Distribution</p>
            <div className="h-64 rounded-xl bg-zinc-700 border border-white/10 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-orange-500/20"></div>
            </div>
          </div>
        </div>

        {/* 5. CALL-TO-ACTION */}
        <div className="mt-16 rounded-3xl bg-zinc-900 border border-white/10 p-8 text-center">
          <p className="text-zinc-400 text-sm mb-4">Start your wellness journey today</p>
          <a href="/case-studies/" className="inline-block px-6 py-3 rounded-xl bg-emerald-600/20 text-emerald-300 font-medium hover:bg-emerald-600/30 transition-colors">
            Explore Full Case Study
          </a>
        </div>
      </div>
    </section>
  )
}