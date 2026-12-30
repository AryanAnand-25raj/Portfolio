'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { startViewTransitionSafe } from '@/lib/web-platform';

export type ColorMode = 'dark' | 'light';

export interface ThemeTokens {
  accentText: string;
  accentSub: string;
  accentHover: string;
  accentBg: string;
  accentBorder: string;
  accentBorderHover: string;
  accentGlow: string;
  badge: string;
  badgeActive: string;
  buttonPrimary: string;
  buttonSecondary: string;
  boxBg: string;
  bannerBg: string;
  bannerGlow: string;
  gradientText: string;
  progressBar: string;
  topAura: string;
  hexAccent: string;
  themeName: string;
  pageBg: string;
  cardBg: string;
  cardHeaderBg: string;
  cardInnerBg: string;
  footerBg: string;
  navBg: string;
  hudBg: string;
  inputBg: string;
  bottomVignette: string;
}

const SEMANTIC_TOKENS: ThemeTokens = {
  accentText: 'text-brand',
  accentSub: 'text-brand-highlight',
  accentHover: 'hover:text-brand',
  accentBg: 'bg-brand/10',
  accentBorder: 'border-hairline',
  accentBorderHover: 'hover:border-brand/50 hover:shadow-surface-md',
  accentGlow: 'shadow-brand-glow',
  badge: 'bg-brand/10 border border-brand/25 text-brand',
  badgeActive: 'bg-brand text-brand-fg font-semibold shadow-brand-glow',
  buttonPrimary: 'bg-brand hover:bg-brand-hover text-brand-fg font-semibold shadow-brand-glow transition-all',
  buttonSecondary: 'bg-surface hover:bg-surface-alt border border-hairline text-ink font-medium transition-all',
  boxBg: 'bg-surface border border-hairline shadow-surface-sm',
  bannerBg: 'bg-surface border border-hairline shadow-surface-md',
  bannerGlow: 'bg-brand/10',
  gradientText: 'from-ink via-brand-highlight to-brand',
  progressBar: 'from-brand to-brand-highlight',
  topAura: 'from-brand/15 via-brand-highlight/5 to-transparent',
  hexAccent: '#4D8DFF',
  themeName: 'Unified Dual-Mode',
  pageBg: 'bg-canvas',
  cardBg: 'bg-surface border border-hairline',
  cardHeaderBg: 'bg-surface-alt border-b border-hairline',
  cardInnerBg: 'bg-surface-alt border border-hairline text-ink-secondary',
  footerBg: 'bg-canvas border-t border-hairline',
  navBg: 'bg-surface/85 border border-hairline shadow-surface-md',
  hudBg: 'bg-surface border border-hairline',
  inputBg: 'bg-canvas border border-hairline text-ink placeholder-ink-muted focus:border-brand',
  bottomVignette: 'from-canvas',
};

interface ThemeContextType {
  mode: ColorMode;
  theme: 'titanium';
  tokens: ThemeTokens;
  toggleMode: () => void;
  setMode: (mode: ColorMode, transition?: 'page' | 'scene') => void;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: 'dark',
  theme: 'titanium',
  tokens: SEMANTIC_TOKENS,
  toggleMode: () => {},
  setMode: () => {},
});

const STORAGE_KEY = 'aryan-portfolio-color-mode';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ColorMode>('dark');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        setModeState(saved);
        applyHtmlClass(saved);
      } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initial: ColorMode = prefersDark ? 'dark' : 'light';
        setModeState(initial);
        applyHtmlClass(initial);
      }

      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const onMediaChange = (event: MediaQueryListEvent) => {
        if (!window.localStorage.getItem(STORAGE_KEY)) {
          const nextMode: ColorMode = event.matches ? 'dark' : 'light';
          setModeState(nextMode);
          applyHtmlClass(nextMode);
        }
      };

      mediaQuery.addEventListener?.('change', onMediaChange);
      return () => mediaQuery.removeEventListener?.('change', onMediaChange);
    } catch {
      applyHtmlClass('dark');
      return undefined;
    }
  }, []);

  const applyHtmlClass = (next: ColorMode) => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(next);
  };

  const setMode = (next: ColorMode, transition: 'page' | 'scene' = 'page') => {
    const apply = () => {
      setModeState(next);
      applyHtmlClass(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
    };
    // The WebGL tour blends its own lighting. A document snapshot would
    // freeze the current camera and crossfade two different scroll positions.
    if (transition === 'scene') apply();
    else startViewTransitionSafe(apply);
  };

  const toggleMode = () => {
    setMode(mode === 'dark' ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider
      value={{
        mode,
        theme: 'titanium',
        tokens: SEMANTIC_TOKENS,
        toggleMode,
        setMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function usePortfolioTheme() {
  return useContext(ThemeContext);
}
