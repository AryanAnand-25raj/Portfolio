'use client';

import React, { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';

interface CustomersPricingProps {
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

const TESTIMONIALS = [
  {
    quote:
      'SynthTrace cut our RAG debugging loop from two days to fifteen minutes. Having p99 latency and token attribution in one OpenTelemetry view is indispensable.',
    author: 'Elena Rostova',
    role: 'VP of AI Engineering, Vanguard AI',
  },
  {
    quote:
      'Deterministic trace replay caught a silent embedding drift regression before it reached 40,000 enterprise seats. It paid for itself in the first week.',
    author: 'Marcus Vance',
    role: 'Staff ML Architect, Northstar',
  },
];

const TIERS = [
  {
    name: 'Developer',
    monthly: '$0',
    annual: '$0',
    description: 'For solo engineers and early prototypes.',
    features: ['250k spans / month', '7-day trace retention', 'TypeScript & Python SDKs', 'Community Discord'],
    highlighted: false,
    cta: 'Start Free',
  },
  {
    name: 'Pro',
    monthly: '$49',
    annual: '$39',
    description: 'For production AI teams shipping weekly.',
    features: [
      '10M spans / month',
      '30-day full trace retention',
      'Automated drift & eval alerts',
      'Deterministic prompt replay',
    ],
    highlighted: true,
    cta: 'Start 14-Day Trial',
  },
  {
    name: 'Enterprise',
    monthly: 'Custom',
    annual: 'Custom',
    description: 'For regulated workloads & dedicated VPCs.',
    features: [
      'Unlimited ingestion & retention',
      'BYOC / Self-hosted deployment',
      'SOC2 Type II & HIPAA BAA',
      'Dedicated solutions engineer',
    ],
    highlighted: false,
    cta: 'Contact Sales',
  },
];

export function CustomersAndPricing({ onOpenAuth }: CustomersPricingProps) {
  const [annual, setAnnual] = useState(true);

  return (
    <>
      {/* Customers Section */}
      <section id="customers" className="border-t border-white/[0.08] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-indigo-400">
              Customer Stories
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[#FAFAFA] sm:text-4xl">
              Engineered for teams that cannot afford blind spots.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.author}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-7"
              >
                <p className="text-base leading-relaxed text-[#FAFAFA]">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="mt-6 border-t border-white/[0.06] pt-4">
                  <p className="text-sm font-semibold text-[#FAFAFA]">{item.author}</p>
                  <p className="font-mono text-xs text-[#A1A1AA]">{item.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="border-t border-white/[0.08] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-indigo-400">
              Transparent Pricing
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[#FAFAFA] sm:text-4xl">
              Predictable scaling from prototype to billions of spans.
            </h2>

            {/* Billing Toggle */}
            <div className="mt-7 inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#111114] p-1 font-mono text-xs">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={`rounded-full px-4 py-1.5 transition-colors ${
                  !annual ? 'bg-[#6366F1] text-white' : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={`rounded-full px-4 py-1.5 transition-colors ${
                  annual ? 'bg-[#6366F1] text-white' : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                Annual (Save 20%)
              </button>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {TIERS.map((tier) => {
              const price = annual ? tier.annual : tier.monthly;
              return (
                <div
                  key={tier.name}
                  className={`flex flex-col justify-between rounded-2xl border p-7 transition-all ${
                    tier.highlighted
                      ? 'border-indigo-500/50 bg-[#111114] shadow-[0_0_40px_rgba(99,102,241,0.14)]'
                      : 'border-white/[0.08] bg-[#111114]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-[#FAFAFA]">{tier.name}</h3>
                      {tier.highlighted && (
                        <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-300 border border-indigo-500/30">
                          MOST POPULAR
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-[#A1A1AA]">{tier.description}</p>

                    <div className="mt-6 flex items-baseline gap-1.5">
                      <span className="font-mono text-4xl font-bold tracking-tight text-[#FAFAFA]">
                        {price}
                      </span>
                      {price !== 'Custom' && (
                        <span className="font-mono text-xs text-[#A1A1AA]">/ seat / mo</span>
                      )}
                    </div>

                    <ul className="mt-6 space-y-3 border-t border-white/[0.06] pt-6 text-sm text-[#A1A1AA]">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2.5">
                          <Check className="h-4 w-4 shrink-0 text-indigo-400" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenAuth('signup')}
                    className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] ${
                      tier.highlighted
                        ? 'bg-[#6366F1] text-white hover:bg-indigo-500 shadow-[0_6px_24px_rgba(99,102,241,0.3)]'
                        : 'border border-white/[0.1] bg-[#09090B] text-[#FAFAFA] hover:border-white/25'
                    }`}
                  >
                    <span>{tier.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
