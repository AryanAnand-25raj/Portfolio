'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Maximize2,
  Minimize2,
  ChevronUp,
} from 'lucide-react';
import { usePortfolioTheme } from '@/context/theme-context';

export function ScrollTelemetryHud() {
  const { theme, tokens } = usePortfolioTheme();
  const [scrollY, setScrollY] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('home');
  const [isExpanded, setIsExpanded] = useState(false);
  const [fps, setFps] = useState(60);

  useEffect(() => {
    let lastTime = performance.now();
    let frameCount = 0;
    let fpsAnimationId: number;

    const calcFps = () => {
      const now = performance.now();
      frameCount++;
      if (now - lastTime >= 1000) {
        setFps(Math.min(60, Math.round((frameCount * 1000) / (now - lastTime))));
        frameCount = 0;
        lastTime = now;
      }
      fpsAnimationId = requestAnimationFrame(calcFps);
    };

    fpsAnimationId = requestAnimationFrame(calcFps);

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrollY(Math.round(currentScrollY));

      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = totalHeight > 0 ? Math.min(100, Math.round((currentScrollY / totalHeight) * 100)) : 0;
      setScrollProgress(progress);

      // Section tracker
      const sectionIds = ['home', 'bento', 'workflow', 'uiux', 'projects', 'about', 'expertise', 'learning', 'achievements', 'contact'];
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= currentScrollY + 300) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(fpsAnimationId);
    };
  }, []);

  return (
    <>
      {/* 1. Hairline Scroll Progress Bar at very top (Theme-Colored) */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-[60] bg-black/50 pointer-events-none">
        <motion.div
          className={`h-full bg-gradient-to-r ${tokens.progressBar} transition-all duration-300`}
          style={{ width: `${scrollProgress}%` }}
          transition={{ ease: 'easeOut', duration: 0.1 }}
        />
      </div>

      {/* 2. Floating UI/UX Telemetry HUD (Bottom Right, Theme-Colored) */}
      <aside aria-label="Live UI/UX Telemetry HUD" className="fixed bottom-5 right-5 z-40 hidden md:block select-none">
        <motion.div
          layout
          className={`rounded-2xl glass-panel border backdrop-blur-xl transition-all duration-500 ${tokens.hudBg} ${tokens.accentBorder}`}
        >
          {/* Collapsed Pill View */}
          <div className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-mono text-zinc-300">
            <span className="flex items-center gap-1.5 text-[10px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-zinc-400">{fps} FPS</span>
            </span>

            <span className="text-zinc-600">•</span>

            <span className={`font-bold transition-colors ${tokens.accentText}`}>
              #{activeSection}
            </span>

            <span className="text-zinc-600">•</span>

            <span className="text-zinc-400 text-[11px]">
              {scrollProgress}%
            </span>

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors ml-1"
              title={isExpanded ? 'Collapse UI/UX HUD' : 'Expand UI/UX Telemetry'}
            >
              {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Expanded Telemetry Drawer */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="px-4 pb-3 pt-1 border-t border-white/10 text-[11px] font-mono space-y-2 text-zinc-400 w-64"
              >
                <div className="flex justify-between items-center pt-1">
                  <span className="text-zinc-500">Scroll Depth:</span>
                  <span className="text-zinc-200 font-bold">{scrollY} px</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-zinc-500">Grid Rhythm:</span>
                  <span className="text-zinc-200">8pt Base / 12-Col</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-zinc-500">Color System:</span>
                  <span className={`font-bold ${tokens.accentText}`}>60-30-10 Tokens</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-zinc-500">Theme Active:</span>
                  <span className={`font-bold capitalize ${tokens.accentText}`}>{theme}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-zinc-500">Contrast Ratio:</span>
                  <span className="text-emerald-400 font-bold">7.8:1 (AAA)</span>
                </div>

                <button
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className={`w-full mt-2 py-1.5 rounded-lg border transition-all flex items-center justify-center gap-1.5 text-[10px] ${tokens.buttonSecondary}`}
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Scroll To Top</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </aside>
    </>
  );
}
