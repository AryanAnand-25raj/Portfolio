'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, X, Sparkles } from 'lucide-react';
import { playWelcomeChime } from '@/lib/sound-effects';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { usePortfolioTheme } from '@/context/theme-context';

interface WelcomeNotificationProps {
  onDismiss?: () => void;
}

export function WelcomeNotification({ onDismiss }: WelcomeNotificationProps) {
  const { tokens } = usePortfolioTheme();
  const [isVisible, setIsVisible] = useState(true);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [isPlayingAnimation, setIsPlayingAnimation] = useState(false);

  const handlePlaySound = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    playWelcomeChime();
    setHasPlayed(true);
    setIsPlayingAnimation(true);
    setTimeout(() => setIsPlayingAnimation(false), 1800);
  };

  useEffect(() => {
    // Attempt playback on first interaction anywhere on page if not played yet
    const handleFirstInteraction = () => {
      if (!hasPlayed) {
        handlePlaySound();
      }
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction, { once: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true });
    window.addEventListener('touchstart', handleFirstInteraction, { once: true });

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, [hasPlayed]);

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsVisible(false);
    if (onDismiss) onDismiss();
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.aside
        aria-label="Welcome notification"
        initial={{ y: -80, opacity: 0, scale: 0.92 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: -60, opacity: 0, scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4 pointer-events-auto"
      >
        <div className={`glass-panel border ${tokens.hudBg} ${tokens.accentBorder} rounded-2xl p-3.5 sm:p-4 backdrop-blur-2xl flex items-center justify-between gap-3 transition-all duration-500`}>
          
          {/* Avatar & Radar Pulse */}
          <div className="relative shrink-0">
            <div className={`w-11 h-11 rounded-xl overflow-hidden bg-gradient-to-tr ${tokens.progressBar} p-[1.5px] shadow-sm`}>
              <div className={`w-full h-full rounded-[10px] overflow-hidden ${tokens.cardInnerBg}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={PORTFOLIO_DATA.personal.avatar}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = PORTFOLIO_DATA.personal.avatarFallback;
                  }}
                  alt={PORTFOLIO_DATA.personal.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${tokens.badgeActive} opacity-75`}></span>
              <span className={`relative inline-flex rounded-full h-3 w-3 ${tokens.badgeActive} border border-[#0d101d]`}></span>
            </span>
          </div>

          {/* Message Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <Sparkles className={`w-3.5 h-3.5 shrink-0 ${tokens.accentText}`} />
              <h3 className="text-xs sm:text-sm font-bold text-white tracking-wide truncate">
                Welcome to Aryan Anand&apos;s Portfolio
              </h3>
            </div>
            <p className="text-[11px] text-zinc-300 mt-0.5 line-clamp-1">
              Select your card theme, flip for credentials &amp; tap Enter!
            </p>
          </div>

          {/* Sound Action Pill & Close Button */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handlePlaySound}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold font-mono transition-all duration-300 shadow-sm ${
                isPlayingAnimation 
                  ? `${tokens.buttonPrimary} scale-105` 
                  : `${tokens.buttonSecondary}`
              }`}
              title="Play Welcome Sound"
            >
              <Volume2 className={`w-3.5 h-3.5 ${isPlayingAnimation ? 'animate-bounce text-white' : tokens.accentText}`} />
              <span className="hidden sm:inline">
                {isPlayingAnimation ? 'Playing...' : 'Play Sound'}
              </span>
            </button>

            <button
              onClick={handleClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
              title="Dismiss Notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
