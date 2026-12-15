'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import {
  Home,
  User,
  Cpu,
  FolderGit2,
  GitCommit,
  GraduationCap,
  Mail,
  CreditCard,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePortfolioTheme } from '@/context/theme-context';
import { SPRING_NAV, staggerContainer, staggerChildren } from '@/lib/animations';
import { prefersReducedMotion, supportsNavigationApi } from '@/lib/web-platform';

export interface NavSegment {
  id: string;
  label: string;
  icon: React.ElementType;
}

const NAV_SEGMENTS: NavSegment[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'about', label: 'About', icon: User },
  { id: 'stack', label: 'Skills', icon: Cpu },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'journey', label: 'Experience', icon: GitCommit },
  { id: 'achievements', label: 'Education', icon: GraduationCap },
  { id: 'contact', label: 'Contact', icon: Mail },
];

interface IosNavbarProps {
  onShowCard?: () => void;
}

export function IosNavbar({ onShowCard }: IosNavbarProps) {
  const { mode, toggleMode } = usePortfolioTheme();
  const [activeSection, setActiveSection] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isManualScrollRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // GPU-accelerated scroll progress bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });

  useEffect(() => {
    let rafId = 0;

    const processScroll = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      setScrolled(scrollY > 24);

      if (isManualScrollRef.current) return;

      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 60) {
        setActiveSection('contact');
        return;
      }

      if (scrollY < 120) {
        setActiveSection('home');
        return;
      }

      const scrollPos = scrollY + 180;
      for (let i = NAV_SEGMENTS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_SEGMENTS[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(NAV_SEGMENTS[i].id);
          break;
        }
      }
    };

    const handleScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(processScroll);
    };

    let navRafId = 0;

    const handleHashNavigation = () => {
      const hashId = window.location.hash.replace('#', '');
      if (hashId && NAV_SEGMENTS.some((s) => s.id === hashId)) {
        if (navRafId !== 0) window.cancelAnimationFrame(navRafId);
        navRafId = window.requestAnimationFrame(() => {
          navRafId = 0;
          scrollToElement(hashId, false);
        });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('hashchange', handleHashNavigation);
    window.addEventListener('popstate', handleHashNavigation);

    // Progressive Navigation API (Baseline 2026) handler for same-document section traversal
    type NavigateEventLike = Event & {
      canIntercept?: boolean;
      hashChange?: boolean;
      userInitiated?: boolean;
      navigationType?: 'push' | 'replace' | 'reload' | 'traverse';
      destination?: { url?: string };
      intercept?: (opts: { handler: () => Promise<void> }) => void;
      scroll?: () => void;
    };
    type NavigationApiLike = EventTarget & {
      addEventListener: (type: string, listener: (e: NavigateEventLike) => void) => void;
      removeEventListener: (type: string, listener: (e: NavigateEventLike) => void) => void;
    };

    const navApi = supportsNavigationApi()
      ? ((window as unknown as { navigation?: NavigationApiLike }).navigation ?? null)
      : null;

    const handleNavigateApi = (event: NavigateEventLike) => {
      // Never intercept programmatic replaceState/pushState from Next.js router or URLSync
      if (
        !event.canIntercept ||
        event.hashChange ||
        event.navigationType === 'replace' ||
        (!event.userInitiated && event.navigationType !== 'traverse') ||
        !event.destination?.url
      ) {
        return;
      }
      try {
        const destUrl = new URL(event.destination.url);
        const hashId = destUrl.hash.replace('#', '');
        if (
          destUrl.origin === window.location.origin &&
          destUrl.pathname === window.location.pathname &&
          destUrl.search === window.location.search &&
          hashId &&
          NAV_SEGMENTS.some((s) => s.id === hashId)
        ) {
          event.intercept?.({
            handler: () =>
              new Promise<void>((resolve) => {
                // Defer React state updates outside Navigation/useInsertionEffect stack frames
                navRafId = window.requestAnimationFrame(() => {
                  navRafId = 0;
                  scrollToElement(hashId, false);
                  event.scroll?.();
                  resolve();
                });
              }),
          });
        }
      } catch {
        // Ignore malformed URLs
      }
    };

    navApi?.addEventListener('navigate', handleNavigateApi);
    processScroll();

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      if (navRafId !== 0) window.cancelAnimationFrame(navRafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('hashchange', handleHashNavigation);
      window.removeEventListener('popstate', handleHashNavigation);
      navApi?.removeEventListener('navigate', handleNavigateApi);
    };
  }, []);

  const scrollToElement = (id: string, pushHistory = true) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    isManualScrollRef.current = true;
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      isManualScrollRef.current = false;
    }, 850);

    if (pushHistory && typeof window !== 'undefined') {
      const targetHash = id === 'home' ? '#home' : `#${id}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(
          null,
          '',
          `${window.location.pathname}${window.location.search}${targetHash}`
        );
      }
    }

    const scrollBehavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';

    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: scrollBehavior });
      return;
    }

    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 90;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({ top: offsetPosition, behavior: scrollBehavior });
    }
  };

  return (
    <>
      {/* Top Hairline Scroll Progress Indicator */}
      <motion.div
        style={{ scaleX }}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-brand via-brand-highlight to-brand pointer-events-none"
      />

      {/* Desktop Top Floating Glass Capsule Navbar (Always visible on scroll) */}
      <header
        className="fixed top-4 left-0 right-0 z-50 hidden md:flex items-center justify-between px-6 lg:px-10 pointer-events-none select-none"
      >
        <div className="w-32 flex justify-start">
          {onShowCard && (
            <button
              type="button"
              onClick={onShowCard}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-hairline bg-surface/85 backdrop-blur-xl px-3.5 py-1.5 font-mono text-xs text-ink-secondary shadow-surface-sm transition-all duration-200 hover:border-brand/50 hover:text-ink active:scale-95"
              title="Open Portfolio Card"
            >
              <CreditCard className="h-3.5 w-3.5 text-brand" />
              <span>ID Pass</span>
            </button>
          )}
        </div>

        <nav
          role="tablist"
          aria-label="Portfolio sections"
          className={cn(
            'pointer-events-auto flex items-center rounded-full border p-1 transition-all duration-300 backdrop-blur-2xl',
            scrolled
              ? 'border-brand/30 bg-nav-surface/95 shadow-surface-md scale-[0.98]'
              : 'border-hairline bg-nav-surface/85 shadow-surface-sm scale-100'
          )}
        >
          {NAV_SEGMENTS.map((segment) => {
            const isActive = activeSection === segment.id;
            return (
              <button
                key={segment.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => scrollToElement(segment.id)}
                className={cn(
                  'relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 whitespace-nowrap',
                  isActive ? 'text-brand-fg font-semibold' : 'text-ink-secondary hover:text-ink'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="titanium-nav-pill"
                    className="absolute inset-0 rounded-full bg-brand shadow-brand-glow"
                    transition={SPRING_NAV}
                  />
                )}
                <span className="relative z-10">{segment.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="w-32 flex justify-end">
          <button
            type="button"
            onClick={toggleMode}
            aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-hairline bg-surface/85 backdrop-blur-xl px-3.5 py-1.5 font-mono text-[11px] text-ink-secondary shadow-surface-sm transition-all duration-200 hover:border-brand/50 hover:text-ink active:scale-95"
          >
            <motion.span
              key={mode}
              initial={{ rotate: -45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="inline-flex"
            >
              {mode === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-brand" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-brand" />
              )}
            </motion.span>
            <span>{mode === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Top Header + Animated Drawer */}
      <div className="fixed top-3 left-3 right-3 z-50 flex md:hidden items-center justify-between pointer-events-none">
        <span className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-hairline bg-surface/90 backdrop-blur-xl px-3 py-1.5 font-mono text-[11px] text-ink shadow-surface-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          ARYAN ANAND
        </span>
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMode}
            aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
            className="inline-flex items-center justify-center rounded-full border border-hairline bg-surface/90 backdrop-blur-xl p-1.5 text-ink-secondary shadow-surface-sm"
          >
            {mode === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
          {onShowCard && (
            <button
              type="button"
              onClick={onShowCard}
              className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface/90 backdrop-blur-xl px-2.5 py-1.5 font-mono text-[11px] text-brand shadow-surface-sm"
            >
              <CreditCard className="h-3.5 w-3.5" />
              <span>ID</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center rounded-full border border-hairline bg-surface/90 backdrop-blur-xl p-1.5 text-ink shadow-surface-sm"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Smooth Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="fixed top-14 left-3 right-3 z-50 md:hidden rounded-2xl border border-hairline bg-surface/95 backdrop-blur-2xl p-3 shadow-surface-md"
          >
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-2 gap-1.5"
            >
              {NAV_SEGMENTS.map((segment) => {
                const Icon = segment.icon;
                const isActive = activeSection === segment.id;
                return (
                  <motion.button
                    key={segment.id}
                    variants={staggerChildren}
                    type="button"
                    onClick={() => scrollToElement(segment.id)}
                    className={cn(
                      'flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors',
                      isActive
                        ? 'bg-brand text-brand-fg font-semibold'
                        : 'bg-surface-alt text-ink-secondary hover:text-ink'
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{segment.label}</span>
                  </motion.button>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
