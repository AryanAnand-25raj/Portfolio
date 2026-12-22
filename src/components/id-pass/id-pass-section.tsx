'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Snowflake,
  Waves,
  Smartphone,
  Sparkles,
  RotateCcw,
  Copy,
  Check,
  ExternalLink,
  Mail,
  Github,
  Linkedin,
  Instagram,
  Move,
  ShieldCheck,
  QrCode,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { usePortfolioTheme } from '@/context/theme-context';
import { XLogoIcon, ThreadsLogoIcon } from '@/components/ui/social-icons';
import { copyTextSafe } from '@/lib/web-platform';
import {
  ID_PASS_INSPIRATION_URL,
  ID_PASS_PHYSICS_CONFIG,
  IdPassSimHandle,
  ImpulseVector,
  PassSeasonMode,
} from './id-pass-types';
import { useMotionSensors } from './use-motion-sensors';
import { IdPassStaticFallback } from './id-pass-fallback';
import { detectWebGLSupport, WebGLErrorBoundary } from './webgl-error-boundary';

const LazyIdPassCanvas = dynamic(() => import('./id-pass-canvas'), {
  ssr: false,
});

function DeterministicQrSvg() {
  const cells = 13;
  const rects = useMemo(() => {
    const out: Array<{ x: number; y: number }> = [];
    const isFinder = (r: number, c: number) =>
      (r < 3 && c < 3) || (r < 3 && c >= cells - 3) || (r >= cells - 3 && c < 3);

    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        let on = false;
        if (isFinder(r, c)) {
          const lr = r >= cells - 3 ? r - (cells - 3) : r;
          const lc = c >= cells - 3 ? c - (cells - 3) : c;
          on = lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1);
        } else {
          on = ((r * 29 + c * 17 + r * c * 5) % 11) < 5;
        }
        if (on) out.push({ x: c, y: r });
      }
    }
    return out;
  }, []);

  return (
    <svg
      viewBox="0 0 13 13"
      role="img"
      aria-label="Verification QR matrix for Aryan Anand portfolio"
      className="h-20 w-20 rounded-xl bg-white p-1.5 text-slate-950 shadow-inner shrink-0"
    >
      {rects.map((pt) => (
        <rect
          key={`${pt.x}-${pt.y}`}
          x={pt.x + 0.08}
          y={pt.y + 0.08}
          width={0.84}
          height={0.84}
          rx={0.14}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

export function IdPassSection() {
  const { mode: themeMode } = usePortfolioTheme();
  const sectionRef = useRef<HTMLElement | null>(null);
  const simHandleRef = useRef<IdPassSimHandle | null>(null);

  const [seasonMode, setSeasonMode] = useState<PassSeasonMode>('underwater');
  const [crackLevel, setCrackLevel] = useState(0);
  const [nearViewport, setNearViewport] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState(
    'Interactive underwater ID pass ready.'
  );

  // Sync prefers-reduced-motion dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Sync document visibility to prevent background CPU burn / physics spikes
  useEffect(() => {
    if (typeof document === 'undefined') return;
    setIsHidden(document.hidden);
    const onVisibility = () => setIsHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Detect WebGL capability safely on mount
  useEffect(() => {
    setWebglSupported(detectWebGLSupport());
  }, []);

  // Lazy-load trigger when approaching viewport + pause physics when offscreen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNearViewport(true);
      setIsVisible(true);
      return;
    }

    const prefetchObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
          prefetchObserver.disconnect();
        }
      },
      { rootMargin: '320px 0px' }
    );

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.08 }
    );

    prefetchObserver.observe(el);
    visibilityObserver.observe(el);

    return () => {
      prefetchObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  const incrementFreezeCrack = useCallback((strength = 1) => {
    if (strength < 0.22) return;
    setCrackLevel((prev) => {
      const next = prev + 1;
      if (next >= ID_PASS_PHYSICS_CONFIG.maxCrackLevel) {
        setSeasonMode('underwater');
        setLiveAnnouncement('Ice cracked open — underwater mode restored.');
        simHandleRef.current?.applyImpulse({ x: 0.6, y: 0.5, z: 0.4 }, 3400);
        return 0;
      }
      setLiveAnnouncement(
        `Ice stress level ${next} of ${ID_PASS_PHYSICS_CONFIG.maxCrackLevel}.`
      );
      return next;
    });
  }, []);

  const handleSensorImpulse = useCallback(
    (impulse: ImpulseVector, strength: number) => {
      simHandleRef.current?.applyImpulse(impulse, 3000);
      if (seasonMode === 'frozen' && strength > 0.35) {
        incrementFreezeCrack(strength);
      }
    },
    [seasonMode, incrementFreezeCrack]
  );

  const { motionState, requestMotionPermission } = useMotionSensors({
    isVisible,
    isHidden,
    reducedMotion,
    mode: seasonMode,
    onMotionImpulse: handleSensorImpulse,
  });

  const handleShakeButton = useCallback(() => {
    const dir = Math.random() > 0.5 ? 1 : -1;
    const impulseStrength = reducedMotion ? 0.28 : 1.0;
    simHandleRef.current?.applyImpulse(
      {
        x: dir * 1.35 * impulseStrength,
        y: 0.65 * impulseStrength,
        z: 0.45 * impulseStrength,
      },
      3200
    );

    if (seasonMode === 'frozen') {
      incrementFreezeCrack(1);
    } else {
      setLiveAnnouncement('Jostled underwater ID pass.');
    }
  }, [reducedMotion, seasonMode, incrementFreezeCrack]);

  const handleToggleFreeze = useCallback(() => {
    setSeasonMode((prev) => {
      const next = prev === 'underwater' ? 'frozen' : 'underwater';
      setCrackLevel(0);
      setLiveAnnouncement(
        next === 'frozen'
          ? 'Seasonal freeze mode active. Tap or shake the pass to fracture ice, or select Thaw.'
          : 'Thawed back to underwater floating mode.'
      );
      if (next === 'underwater') {
        simHandleRef.current?.applyImpulse({ x: 0.45, y: 0.35, z: 0.2 }, 2800);
      }
      return next;
    });
  }, []);

  const handleTapPass = useCallback(() => {
    if (seasonMode === 'frozen') {
      simHandleRef.current?.applyImpulse({ x: 0.35, y: 0.18, z: 0.15 }, 1600);
      incrementFreezeCrack(1);
    }
  }, [seasonMode, incrementFreezeCrack]);

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      simHandleRef.current?.nudge(-0.7, 0.1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      simHandleRef.current?.nudge(0.7, 0.1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      simHandleRef.current?.nudge(0, 0.7);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      simHandleRef.current?.nudge(0, -0.5);
    } else if (e.key === 's' || e.key === 'S') {
      e.preventDefault();
      handleShakeButton();
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      handleToggleFreeze();
    } else if (e.key === 'Home') {
      e.preventDefault();
      simHandleRef.current?.resetPose();
    }
  };

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyTextSafe(text);
    if (ok) {
      setCopiedKey(key);
      setLiveAnnouncement(`Copied ${key} to clipboard.`);
      window.setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  const motionBadgeLabel = useMemo(() => {
    switch (motionState) {
      case 'prompting':
        return 'Requesting…';
      case 'listening':
        return 'Calibrating…';
      case 'granted':
        return 'Motion Active';
      case 'denied':
        return 'Permission Denied';
      case 'unavailable':
        return 'Sensor Unavailable';
      case 'https-required':
        return 'HTTPS Required';
      case 'error':
        return 'Motion Error';
      default:
        return 'Enable Motion';
    }
  }, [motionState]);

  const showInteractiveWebGL = nearViewport && webglSupported && !webglFailed;

  return (
    <section
      id="id-pass"
      ref={sectionRef}
      aria-labelledby="id-pass-heading"
      className="py-24 px-4 max-w-6xl mx-auto scroll-mt-24"
    >
      {/* Screen-reader live region for mode & crack feedback */}
      <span className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </span>

      {/* Section Header matching existing site aesthetic */}
      <div className="mb-12 max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 font-mono text-xs text-brand mb-4">
          {seasonMode === 'frozen' ? (
            <Snowflake className="h-3.5 w-3.5" />
          ) : (
            <Waves className="h-3.5 w-3.5" />
          )}
          <span>02 // INTERACTIVE AQUA ID PASS</span>
        </div>
        <h2
          id="id-pass-heading"
          className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-ink leading-tight"
        >
          Suspended in physics,{' '}
          <span className="text-brand">grounded in semantic HTML.</span>
        </h2>
        <p className="mt-4 text-sm sm:text-base text-ink-secondary leading-relaxed">
          Drag the tethered developer pass directly inside the underwater tank, shake it using
          the controls or device motion sensors, or freeze the vessel seasonally and crack the ice.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Decorative Physics Stage + Accessible Controls (7 cols) */}
        <div className="lg:col-span-7 flex flex-col rounded-3xl border border-hairline bg-surface p-4 sm:p-5 shadow-surface-sm">
          <div
            tabIndex={0}
            role="application"
            aria-label="Interactive lanyard ID pass physics tank. Use arrow keys to swing pass, S to shake, F to toggle seasonal freeze, or Home to reset."
            onKeyDown={handleStageKeyDown}
            className="relative h-[420px] sm:h-[480px] w-full overflow-hidden rounded-[22px] border border-hairline bg-[#071824] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            style={{ touchAction: 'pan-y' }}
          >
            {!nearViewport ? (
              <IdPassStaticFallback mode={seasonMode} crackLevel={crackLevel} reason="loading" />
            ) : !showInteractiveWebGL ? (
              <IdPassStaticFallback
                mode={seasonMode}
                crackLevel={crackLevel}
                reason="webgl-unavailable"
                onTapPass={handleTapPass}
              />
            ) : (
              <WebGLErrorBoundary
                onError={() => setWebglFailed(true)}
                fallback={
                  <IdPassStaticFallback
                    mode={seasonMode}
                    crackLevel={crackLevel}
                    reason="webgl-unavailable"
                    onTapPass={handleTapPass}
                  />
                }
              >
                <Suspense
                  fallback={
                    <IdPassStaticFallback
                      mode={seasonMode}
                      crackLevel={crackLevel}
                      reason="loading"
                    />
                  }
                >
                  <LazyIdPassCanvas
                    themeMode={themeMode}
                    seasonMode={seasonMode}
                    crackLevel={crackLevel}
                    isVisible={isVisible}
                    isHidden={isHidden}
                    reducedMotion={reducedMotion}
                    simHandleRef={simHandleRef}
                    onTapPass={handleTapPass}
                    onWebGLFailure={() => setWebglFailed(true)}
                  />
                </Suspense>
              </WebGLErrorBoundary>
            )}

            {/* Top HUD chips */}
            <div className="pointer-events-none absolute left-3 top-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 backdrop-blur-md px-3 py-1 font-mono text-[10px] text-slate-100">
                <Move className="h-3 w-3 text-teal-300" />
                <span>Drag Pass or Use Arrow Keys</span>
              </span>

              {seasonMode === 'frozen' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/40 bg-sky-950/75 backdrop-blur-md px-3 py-1 font-mono text-[10px] text-sky-100">
                  <Snowflake className="h-3 w-3 text-sky-300" />
                  <span>
                    Ice Cracks: {crackLevel}/{ID_PASS_PHYSICS_CONFIG.maxCrackLevel}
                  </span>
                </span>
              )}
            </div>
          </div>

          {/* Explicit Touch / Keyboard / Sensor Control Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleShakeButton}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-brand-fg shadow-brand-glow transition-all hover:bg-brand-hover active:scale-[0.98]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{seasonMode === 'frozen' ? 'Tap / Crack Ice' : 'Shake / Jostle'}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleFreeze}
                aria-pressed={seasonMode === 'frozen'}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-alt px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-brand/50"
              >
                {seasonMode === 'frozen' ? (
                  <>
                    <Waves className="h-3.5 w-3.5 text-brand" />
                    <span>Thaw Pass</span>
                  </>
                ) : (
                  <>
                    <Snowflake className="h-3.5 w-3.5 text-brand" />
                    <span>Freeze Pass</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={requestMotionPermission}
                disabled={motionState === 'prompting' || reducedMotion}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3.5 py-2 font-mono text-[11px] text-ink-secondary transition-colors hover:border-brand/50 hover:text-ink disabled:opacity-50"
                title="Progressive enhancement: enable device accelerometer motion"
              >
                <Smartphone className="h-3.5 w-3.5 text-brand" />
                <span>{motionBadgeLabel}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => simHandleRef.current?.resetPose()}
              aria-label="Reset hanging pass position"
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3.5 py-2 font-mono text-[11px] text-ink-secondary transition-colors hover:border-brand/50 hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Authoritative Semantic DOM ID Pass Card (5 cols) */}
        <article
          aria-labelledby="semantic-pass-name"
          className="lg:col-span-5 rounded-3xl border border-hairline bg-surface p-6 sm:p-7 shadow-surface-sm flex flex-col justify-between gap-6"
        >
          <div className="space-y-5">
            {/* Credential Top Row */}
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
              <div className="flex items-center gap-3.5">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-hairline bg-canvas shadow-surface-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PORTFOLIO_DATA.personal.avatar}
                    alt={PORTFOLIO_DATA.personal.name}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-brand">
                    <ShieldCheck className="h-3 w-3" />
                    Verified Developer Pass
                  </span>
                  <h3
                    id="semantic-pass-name"
                    className="text-xl font-bold tracking-tight text-ink mt-0.5"
                  >
                    {PORTFOLIO_DATA.personal.name}
                  </h3>
                  <p className="font-mono text-xs text-ink-secondary">
                    {PORTFOLIO_DATA.personal.role} • @{PORTFOLIO_DATA.personal.handle}
                  </p>
                </div>
              </div>
            </div>

            {/* Structured Specs */}
            <dl className="grid grid-cols-1 gap-3 text-xs font-mono">
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-hairline bg-canvas-secondary/60 px-3.5 py-2.5">
                <dt className="text-ink-muted">INSTITUTION</dt>
                <dd className="text-right font-medium text-ink">GCET (AKTU) • 2025–2029</dd>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-hairline bg-canvas-secondary/60 px-3.5 py-2.5">
                <dt className="text-ink-muted">PASS SERIAL</dt>
                <dd className="text-right font-medium text-ink">
                  {PORTFOLIO_DATA.personal.card.cardNumber}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-hairline bg-canvas-secondary/60 px-3.5 py-2.5">
                <dt className="text-ink-muted">STATUS</dt>
                <dd className="text-right font-medium text-success">
                  {PORTFOLIO_DATA.personal.status}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-hairline bg-canvas-secondary/60 px-3.5 py-2.5">
                <dt className="text-ink-muted">VESSEL STATE</dt>
                <dd className="text-right font-medium text-brand capitalize">
                  {seasonMode}
                  {seasonMode === 'frozen'
                    ? ` (${crackLevel}/${ID_PASS_PHYSICS_CONFIG.maxCrackLevel} cracks)`
                    : ''}
                  {reducedMotion ? ' • Reduced Motion' : ''}
                </dd>
              </div>
            </dl>

            {/* Accessible QR + Quick Copy Block */}
            <div className="flex items-center gap-4 rounded-2xl border border-hairline bg-canvas-secondary/50 p-3.5">
              <DeterministicQrSvg />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-ink">
                  <QrCode className="h-3.5 w-3.5 text-brand" />
                  <span>Direct Credential &amp; Contact</span>
                </div>
                <p className="text-xs text-ink-secondary leading-snug">
                  Copy direct portfolio URL or email without relying on WebGL.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy('URL', 'https://aryan-anand.vercel.app')}
                    className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface px-2.5 py-1 font-mono text-[11px] text-ink transition-colors hover:border-brand/50"
                  >
                    {copiedKey === 'URL' ? (
                      <Check className="h-3 w-3 text-success" />
                    ) : (
                      <Copy className="h-3 w-3 text-brand" />
                    )}
                    <span>{copiedKey === 'URL' ? 'Copied URL' : 'Copy Link'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy('Email', PORTFOLIO_DATA.personal.email)}
                    className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface px-2.5 py-1 font-mono text-[11px] text-ink transition-colors hover:border-brand/50"
                  >
                    {copiedKey === 'Email' ? (
                      <Check className="h-3 w-3 text-success" />
                    ) : (
                      <Copy className="h-3 w-3 text-brand" />
                    )}
                    <span>{copiedKey === 'Email' ? 'Copied Email' : 'Copy Email'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Semantic Social Links & Explicit Inspiration Reference */}
          <div className="space-y-4 border-t border-hairline pt-4">
            <nav aria-label="Developer pass quick links" className="flex flex-wrap gap-2">
              <a
                href={`mailto:${PORTFOLIO_DATA.personal.email}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-alt px-3 py-1.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-brand/50 hover:text-ink"
              >
                <Mail className="h-3.5 w-3.5 text-brand" />
                <span>Email</span>
              </a>
              <a
                href={PORTFOLIO_DATA.personal.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-alt px-3 py-1.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-brand/50 hover:text-ink"
              >
                <Github className="h-3.5 w-3.5 text-brand" />
                <span>GitHub</span>
              </a>
              <a
                href={PORTFOLIO_DATA.personal.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-alt px-3 py-1.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-brand/50 hover:text-ink"
              >
                <Linkedin className="h-3.5 w-3.5 text-brand" />
                <span>LinkedIn</span>
              </a>
              <a
                href={PORTFOLIO_DATA.personal.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-alt px-3 py-1.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-brand/50 hover:text-ink"
              >
                <Instagram className="h-3.5 w-3.5 text-brand" />
                <span>Instagram</span>
              </a>
              <a
                href={PORTFOLIO_DATA.personal.socials.x}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-alt px-3 py-1.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-brand/50 hover:text-ink"
              >
                <XLogoIcon className="h-3 w-3 text-brand" />
                <span>X</span>
              </a>
              <a
                href={PORTFOLIO_DATA.personal.socials.threads}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-alt px-3 py-1.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-brand/50 hover:text-ink"
              >
                <ThreadsLogoIcon className="h-3 w-3 text-brand" />
                <span>Threads</span>
              </a>
            </nav>

            <div className="rounded-xl border border-hairline bg-canvas-secondary/40 px-3 py-2 font-mono text-[11px] text-ink-secondary">
              <span className="text-ink-muted">Reference Reel: </span>
              <a
                href={ID_PASS_INSPIRATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-brand-highlight underline decoration-brand-highlight/40 hover:text-brand-hover"
              >
                <span>Instagram Reel Concept (@DgsJZzqsIVx)</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
