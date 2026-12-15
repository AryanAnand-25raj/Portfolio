'use client';

import React from 'react';
import { ArrowRight, Github, Linkedin, Twitter } from 'lucide-react';

interface CtaFooterProps {
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export function CtaAndFooter({ onOpenAuth }: CtaFooterProps) {
  return (
    <footer className="border-t border-white/[0.08] bg-[#09090B] pt-20 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Minimalist Dark Gradient Conversion Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#111114] to-[#09090B] p-8 sm:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl"
          />

          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold tracking-[-0.03em] text-[#FAFAFA] sm:text-3xl">
                Ready to see inside your AI pipelines?
              </h2>
              <p className="mt-2 text-sm text-[#A1A1AA] sm:text-base">
                Deploy your first OpenTelemetry tracer in under two minutes. No credit card required.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-[#6366F1] px-6 py-3 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_8px_28px_rgba(99,102,241,0.35)] transition-all hover:bg-indigo-500 active:scale-[0.98]"
            >
              <span>Deploy Your First Tracer</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* 4-Column Enterprise Footer */}
        <div className="mt-16 grid grid-cols-1 gap-10 border-b border-white/[0.08] pb-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand + System Status */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.12] bg-[#111114] text-indigo-400">
                <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                  <path
                    d="M3 12h4l3-7 4 14 3-7h4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-sm font-semibold tracking-tight text-[#FAFAFA]">
                SynthTrace
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#A1A1AA]">
              Sub-millisecond observability, drift detection, and deterministic replay for production AI systems.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>All systems operational</span>
            </div>
          </div>

          {/* Column 2: Product */}
          <div className="space-y-3 text-xs">
            <p className="font-mono font-semibold uppercase tracking-wider text-[#FAFAFA]">Product</p>
            <ul className="space-y-2 text-[#A1A1AA]">
              <li><a href="#product" className="hover:text-[#FAFAFA] transition-colors">Span Capture</a></li>
              <li><a href="#solutions" className="hover:text-[#FAFAFA] transition-colors">Drift Detection</a></li>
              <li><a href="#solutions" className="hover:text-[#FAFAFA] transition-colors">Trace Replay</a></li>
              <li><a href="#pricing" className="hover:text-[#FAFAFA] transition-colors">Pricing</a></li>
            </ul>
          </div>

          {/* Column 3: Resources */}
          <div className="space-y-3 text-xs">
            <p className="font-mono font-semibold uppercase tracking-wider text-[#FAFAFA]">Resources</p>
            <ul className="space-y-2 text-[#A1A1AA]">
              <li><a href="#product" className="hover:text-[#FAFAFA] transition-colors">OpenTelemetry SDK</a></li>
              <li><a href="#customers" className="hover:text-[#FAFAFA] transition-colors">Customer Stories</a></li>
              <li><a href="#top" className="hover:text-[#FAFAFA] transition-colors">API Reference</a></li>
              <li><a href="#top" className="hover:text-[#FAFAFA] transition-colors">Changelog</a></li>
            </ul>
          </div>

          {/* Column 4: Legal & Social */}
          <div className="space-y-3 text-xs">
            <p className="font-mono font-semibold uppercase tracking-wider text-[#FAFAFA]">Legal &amp; Connect</p>
            <ul className="space-y-2 text-[#A1A1AA]">
              <li><a href="#top" className="hover:text-[#FAFAFA] transition-colors">Privacy Policy</a></li>
              <li><a href="#top" className="hover:text-[#FAFAFA] transition-colors">Terms of Service</a></li>
              <li><a href="#top" className="hover:text-[#FAFAFA] transition-colors">Security &amp; SOC2</a></li>
            </ul>
            <div className="flex items-center gap-2 pt-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="SynthTrace on GitHub"
                className="rounded-lg border border-white/[0.08] bg-[#111114] p-2 text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="SynthTrace on X"
                className="rounded-lg border border-white/[0.08] bg-[#111114] p-2 text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="SynthTrace on LinkedIn"
                className="rounded-lg border border-white/[0.08] bg-[#111114] p-2 text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 font-mono text-[11px] text-[#A1A1AA] sm:flex-row">
          <span>© {new Date().getFullYear()} SynthTrace Inc. All rights reserved.</span>
          <span>60-30-10 Obsidian Design System • Built with Next.js &amp; Tailwind CSS</span>
        </div>
      </div>
    </footer>
  );
}
