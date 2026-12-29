'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Snowflake,
  Waves,
  Smartphone,
  Sparkles,
  RotateCcw,
  FlipHorizontal2,
} from 'lucide-react';
import { usePortfolioTheme } from '@/context/theme-context';
import {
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

interface IdPassTankStageProps {
  seasonMode: PassSeasonMode;
  crackLevel: number;
  reducedMotion: boolean;
  onSeasonChange: (nextMode: PassSeasonMode, nextCrack: number, message: string) => void;
}

/**
 * Lazy-loaded interactive WebGL/Rapier lanyard credit-card ID pass tank,
 * paired with Suspense, WebGL error fallback, and keyboard/touch controls.
 */
export function IdPassTankStage({
  seasonMode,
  crackLevel,
  reducedMotion,
  onSeasonChange,
}: IdPassTankStageProps) {
  const { mode: themeMode } = usePortfolioTheme();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const simHandleRef = useRef<IdPassSimHandle | null>(null);

  const [nearViewport, setNearViewport] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    setIsHidden(document.hidden);
    const onVisibility = () => setIsHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    setWebglSupported(detectWebGLSupport());
  }, []);

  useEffect(() => {
    const el = stageRef.current;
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
      { rootMargin: '240px 0px' }
    );

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    prefetchObserver.observe(el);
    visibilityObserver.observe(el);

    return () => {
      prefetchObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  const [rear, setRear] = useState(false);
  const flip = () => {
    if (seasonMode === 'frozen') return;
    setRear(value => !value);
    simHandleRef.current?.flip();
  };
  const reset = () => {
    setRear(false);
    simHandleRef.current?.resetPose();
    onSeasonChange('underwater', 0, 'Pass reset.');
  };

  useEffect(() => {
    if (crackLevel !== ID_PASS_PHYSICS_CONFIG.maxCrackLevel) return;
    const timer = window.setTimeout(() => {
      onSeasonChange('underwater', 0, 'Ice cracked open.');
      if (!reducedMotion) simHandleRef.current?.applyImpulse({ x: 0.6, y: 0.5, z: 0.4 });
    }, 550);
    return () => window.clearTimeout(timer);
  }, [crackLevel, onSeasonChange, reducedMotion]);

  const incrementFreezeCrack = useCallback(
    (strength = 1) => {
      if (strength < 0.22) return;
      const next = crackLevel + 1;
      if (next <= ID_PASS_PHYSICS_CONFIG.maxCrackLevel) {
        onSeasonChange(
          'frozen',
          next,
          `Ice stress level ${next} of ${ID_PASS_PHYSICS_CONFIG.maxCrackLevel}.`
        );
      }
    },
    [crackLevel, onSeasonChange]
  );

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
        x: dir * 1.45 * impulseStrength,
        y: 0.65 * impulseStrength,
        z: 0.48 * impulseStrength,
      },
      3200
    );

    if (seasonMode === 'frozen') {
      incrementFreezeCrack(1);
    } else {
      onSeasonChange('underwater', 0, 'Jostled underwater ID pass.');
    }
  }, [reducedMotion, seasonMode, incrementFreezeCrack, onSeasonChange]);

  const handleToggleFreeze = useCallback(() => {
    if (seasonMode === 'underwater') {
      onSeasonChange(
        'frozen',
        0,
        'Seasonal freeze mode active. Tap or shake the pass to fracture ice, or select Thaw.'
      );
    } else {
      onSeasonChange('underwater', 0, 'Thawed back to underwater floating mode.');
      simHandleRef.current?.applyImpulse({ x: 0.45, y: 0.35, z: 0.2 }, 2800);
    }
  }, [seasonMode, onSeasonChange]);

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
      reset();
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
    <div
      ref={stageRef}
      className="flex flex-col rounded-3xl border border-hairline bg-surface p-3.5 sm:p-4 shadow-surface-md"
    >
      <div
        tabIndex={0}
        role="application"
        aria-label="Interactive lanyard credit card ID pass physics tank. Double-click to flip. Drag with mouse or touch, use arrow keys to swing pass, S to shake, F to toggle seasonal freeze, or Home to reset."
        onKeyDown={handleStageKeyDown}
        className="relative h-[390px] sm:h-[450px] w-full overflow-hidden rounded-[22px] border border-hairline bg-[#071824] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        style={{ touchAction: 'pan-y' }}
      >
        {!nearViewport ? (
          <IdPassStaticFallback rear={rear} onFlip={flip} mode={seasonMode} crackLevel={crackLevel} reason="loading" />
        ) : !showInteractiveWebGL || reducedMotion ? (
          <IdPassStaticFallback rear={rear} onFlip={flip}
            mode={seasonMode}
            crackLevel={crackLevel}
            reason={reducedMotion ? "reduced-motion" : "webgl-unavailable"}
            onTapPass={handleTapPass}
          />
        ) : (
          <WebGLErrorBoundary
            onError={() => setWebglFailed(true)}
            fallback={
              <IdPassStaticFallback rear={rear} onFlip={flip}
                mode={seasonMode}
                crackLevel={crackLevel}
                reason="webgl-unavailable"
                onTapPass={handleTapPass}
              />
            }
          >
            <Suspense
              fallback={
                <IdPassStaticFallback rear={rear} onFlip={flip}
                  mode={seasonMode}
                  crackLevel={crackLevel}
                  reason="loading"
                />
              }
            >
              <LazyIdPassCanvas
                onFlip={flip}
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

      {/* Compact Control Toolbar */}
      <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
        <div className="contents">
          <button
            type="button"
            onClick={handleShakeButton}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-brand-fg shadow-brand-glow transition-all hover:bg-brand-hover active:scale-[0.98]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{seasonMode === 'frozen' ? 'Tap / Crack Ice' : 'Shake / Jostle'}</span>
          </button>

          <button type="button" onClick={flip} aria-pressed={rear} disabled={seasonMode === 'frozen'}
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3 py-2 text-xs text-ink hover:border-brand disabled:opacity-50">
            <FlipHorizontal2 className="h-3.5 w-3.5 text-brand" /> Flip
          </button>

          <button
            type="button"
            onClick={handleToggleFreeze}
            aria-pressed={seasonMode === 'frozen'}
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-alt px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-brand/50"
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
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3 py-2 font-mono text-[11px] text-ink-secondary transition-colors hover:border-brand/50 hover:text-ink disabled:opacity-50"
            title="Progressive enhancement: enable device accelerometer motion"
          >
            <Smartphone className="h-3.5 w-3.5 text-brand" />
            <span>{motionBadgeLabel}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={reset}
          aria-label="Reset hanging pass position"
          className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3 py-2 font-mono text-[11px] text-ink-secondary transition-colors hover:border-brand/50 hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
