'use client';

import React, { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

const NAV_LINKS = [
  { label: 'Product', href: '#product' },
  { label: 'Solutions', href: '#solutions' },
  { label: 'Customers', href: '#customers' },
  { label: 'Pricing', href: '#pricing' },
];

export function SynthTraceNavbar({ onOpenAuth }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#09090B]/75 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Minimal Brand Mark */}
        <a
          href="#top"
          className="group flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] bg-[#111114] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-colors group-hover:border-indigo-500/50">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4 text-indigo-400"
              aria-hidden="true"
            >
              <path
                d="M3 12h4l3-7 4 14 3-7h4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-[#FAFAFA]">
            SynthTrace
          </span>
        </a>

        {/* Center: 4 Clean Navigation Links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#A1A1AA] transition-colors hover:bg-white/[0.04] hover:text-[#FAFAFA] active:scale-[0.98]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Ghost Button + High-Contrast Pill CTA */}
        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#A1A1AA] transition-colors hover:bg-white/[0.05] hover:text-[#FAFAFA] active:scale-[0.98]"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="group inline-flex items-center gap-1.5 rounded-full bg-[#FAFAFA] px-4 py-2 text-sm font-semibold text-[#09090B] shadow-[0_0_20px_rgba(255,255,255,0.12)] transition-all hover:bg-zinc-200 active:scale-[0.97]"
          >
            <span>Get Started</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className="inline-flex md:hidden items-center justify-center rounded-lg border border-white/[0.08] bg-[#111114] p-2 text-[#A1A1AA] hover:text-[#FAFAFA]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#09090B]/95 px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#FAFAFA]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth('login');
              }}
              className="w-full rounded-lg border border-white/[0.08] bg-[#111114] px-4 py-2.5 text-sm font-medium text-[#FAFAFA]"
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth('signup');
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#FAFAFA] px-4 py-2.5 text-sm font-semibold text-[#09090B]"
            >
              <span>Get Started</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
