'use client';

import React, { useState } from 'react';
import { X, CheckCircle2, ArrowRight } from 'lucide-react';
import { SynthTraceNavbar } from '@/components/synthtrace/navbar';
import { HeroShowcase } from '@/components/synthtrace/hero-showcase';
import { SocialProofStrip } from '@/components/synthtrace/social-proof';
import { BentoGridSection } from '@/components/synthtrace/bento-grid';
import { WorkflowSection } from '@/components/synthtrace/workflow-section';
import { CustomersAndPricing } from '@/components/synthtrace/customers-pricing';
import { CtaAndFooter } from '@/components/synthtrace/cta-footer';

export default function SynthTracePage() {
  const [authModal, setAuthModal] = useState<'login' | 'signup' | null>(null);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleOpenAuth = (mode: 'login' | 'signup') => {
    setSubmitted(false);
    setEmail('');
    setAuthModal(mode);
  };

  const handleSubmitAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <SynthTraceNavbar onOpenAuth={handleOpenAuth} />

      <main>
        <HeroShowcase onOpenAuth={handleOpenAuth} />
        <SocialProofStrip />
        <BentoGridSection />
        <WorkflowSection />
        <CustomersAndPricing onOpenAuth={handleOpenAuth} />
      </main>

      <CtaAndFooter onOpenAuth={handleOpenAuth} />

      {/* Interactive Auth / Workspace Provisioning Modal */}
      {authModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setAuthModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#111114] p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setAuthModal(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[#A1A1AA] hover:bg-white/[0.06] hover:text-[#FAFAFA]"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 id="auth-modal-title" className="text-xl font-bold tracking-tight text-[#FAFAFA]">
              {authModal === 'login' ? 'Log in to SynthTrace' : 'Create your SynthTrace workspace'}
            </h2>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">
              {authModal === 'login'
                ? 'Enter your work email to receive a passwordless sign-in link.'
                : 'Get an OTLP ingestion key and 250k free monthly spans.'}
            </p>

            {submitted ? (
              <div className="mt-6 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Workspace link sent</span>
                </div>
                <p className="mt-1 text-xs text-emerald-200/80">
                  Check <span className="font-mono">{email}</span> for your magic link and OTLP API token.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitAuth} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="auth-email" className="block font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                    Work Email
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="engineer@company.com"
                    className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-zinc-600 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6366F1] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_24px_rgba(99,102,241,0.35)] transition-all hover:bg-indigo-500 active:scale-[0.98]"
                >
                  <span>{authModal === 'login' ? 'Send Magic Link' : 'Provision Workspace'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
