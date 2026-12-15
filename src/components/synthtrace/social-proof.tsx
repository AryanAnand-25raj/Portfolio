'use client';

import React from 'react';

const LOGOS = [
  { name: 'Vanguard AI', symbol: 'M12 2L2 19h20L12 2z' },
  { name: 'Northstar', symbol: 'M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7l3-7z' },
  { name: 'Meridian', symbol: 'M4 18L10 6l4 7 6-9' },
  { name: 'Cortex Labs', symbol: 'M12 3a9 9 0 100 18 9 9 0 000-18zm0 5a4 4 0 110 8 4 4 0 010-8z' },
  { name: 'Orbital', symbol: 'M3 12h18M12 3v18M5.6 5.6l12.8 12.8' },
  { name: 'Kinetix', symbol: 'M4 4h7v7H4zM13 13h7v7h-7zM13 4h7v7h-7z' },
];

export function SocialProofStrip() {
  return (
    <section className="border-y border-white/[0.08] bg-[#09090B] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-center font-mono text-xs uppercase tracking-[0.18em] text-[#A1A1AA]">
          Trusted by forward-thinking engineering teams at
        </p>

        <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {LOGOS.map((logo) => (
            <div
              key={logo.name}
              className="group flex items-center justify-center gap-2.5 rounded-xl py-2 opacity-50 transition-opacity duration-300 hover:opacity-100"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 text-[#FAFAFA]"
                aria-hidden="true"
              >
                <path d={logo.symbol} />
              </svg>
              <span className="text-sm font-semibold tracking-tight text-[#FAFAFA]">
                {logo.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
