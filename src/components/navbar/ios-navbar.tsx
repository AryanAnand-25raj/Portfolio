'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import {
  Home,
  User,
  Cpu,
  FolderGit2,
  GitCommit,
  Sun,
  Moon,
  Waves,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePortfolioTheme } from '@/context/theme-context';
import { prefersReducedMotion, supportsNavigationApi } from '@/lib/web-platform';

export interface NavSegment {
  id: string;
  label: string;
  icon: React.ElementType;
}

const NAV_SEGMENTS: NavSegment[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'about', label: 'About', icon: User },
  { id: 'selected', label: 'Projects', icon: FolderGit2 },
  { id: 'stack', label: 'Skills', icon: Cpu },
  { id: 'journey', label: 'Journey', icon: GitCommit },
];

export function IosNavbar({siteWater,toggleWater}:{siteWater:boolean;toggleWater:()=>void}) {
  const { mode, toggleMode } = usePortfolioTheme();
  const [activeSection, setActiveSection] = useState('home');
  const [dockIndex,setDockIndex]=useState(-1);
  const [scrolled, setScrolled] = useState(false);
  const isManualScrollRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // GPU-accelerated scroll progress bar
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });

  useEffect(() => {
    let rafId = 0;

    const processScroll = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      setScrolled(scrollY > 24);

      if (isManualScrollRef.current) return;

      // The welcome scene hides the main page until the visitor enters.
      if (scrollY < 120) {
        setActiveSection('home');
        return;
      }

      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 60) {
        setActiveSection('journey');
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
    let disposed = false;

    const handleHashNavigation = () => {
      const hashId = window.location.hash.replace('#', '');
      if (hashId && (['projects','achievements','domains'].includes(hashId) || NAV_SEGMENTS.some((s) => s.id === hashId))) {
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
      intercept?: (opts: { scroll: 'manual'; handler: () => Promise<void> }) => void;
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
        !event.hashChange ||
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
          (['projects','achievements','domains'].includes(hashId) || NAV_SEGMENTS.some((s) => s.id === hashId))
        ) {
          event.intercept?.({
            scroll: 'manual',
            handler: () =>
              new Promise<void>((resolve) => {
                // Defer React state updates outside Navigation/useInsertionEffect stack frames
                window.requestAnimationFrame(() => {
                  if (!disposed && window.location.hash === destUrl.hash) scrollToElement(hashId, false);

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
    // HomePage already positions the requested section when the tour closes.

    return () => {
      disposed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      if (navRafId !== 0) window.cancelAnimationFrame(navRafId);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('hashchange', handleHashNavigation);
      window.removeEventListener('popstate', handleHashNavigation);
      navApi?.removeEventListener('navigate', handleNavigateApi);
    };
  }, []);

  const scrollToElement = (id: string, pushHistory = true) => {
    setActiveSection(({ projects: 'selected', achievements: 'journey', domains: 'stack' } as Record<string,string>)[id] ?? id);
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
      const headerOffset = id==='selected' ? 0 : window.innerWidth<1024 ? 16 : 90;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({ top: offsetPosition, behavior: scrollBehavior });
    }
  };

  const waterButton = <button type="button" onClick={toggleWater}
    aria-label="Water across the portfolio" aria-pressed={siteWater}
    title={siteWater ? 'Keep water on Home only' : 'Show water across the portfolio'}
    className="water-switch pointer-events-auto">
    <Waves size={17}/><span className="hidden lg:inline">Water</span>
  </button>;

  return (
    <>
      {/* Top Hairline Scroll Progress Indicator */}
      <motion.div
        style={{ scaleX: reduced ? 0 : scaleX }}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-brand via-brand-highlight to-brand pointer-events-none"
      />

      {/* Desktop Top Floating Glass Capsule Navbar (Always visible on scroll) */}
      <motion.header
        initial={reduced ? false : { y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: .6, ease: [.22,1,.36,1] }}
        className="fixed top-4 left-0 right-0 z-50 hidden lg:grid lg:grid-cols-[1fr_auto_1fr] items-center px-6 lg:px-10 pointer-events-none select-none"
      >
        <nav
          aria-label="Portfolio sections"
          className={cn(
            'col-start-2 pointer-events-auto flex items-center rounded-full border p-1 transition-transform duration-300 backdrop-blur-2xl',
            scrolled
              ? 'border-brand/30 bg-nav-surface/95 shadow-surface-md motion-safe:scale-[0.98]'
              : 'border-hairline bg-nav-surface/85 shadow-surface-sm scale-100'
          )}
        >
          <a href="#home" className="hidden xl:inline-flex items-center px-2" aria-label="Aryan Anand">
            <Image src={PORTFOLIO_DATA.personal.avatarCutout} alt="" width={896} height={1096}
              sizes="32px" className="size-8 rounded-full bg-[var(--wash)] object-cover object-top"/>
          </a>
          {NAV_SEGMENTS.map((segment) => {
            const isActive = activeSection === segment.id;
            return (
              <button
                key={segment.id}
                type="button"
                
                aria-current={isActive ? 'location' : undefined}
                onClick={() => scrollToElement(segment.id)}
                className={cn(
                  'relative px-2 lg:px-3.5 py-2 rounded-full text-xs font-medium transition-colors duration-200 whitespace-nowrap',
                  isActive ? 'text-brand-fg font-semibold' : 'text-ink-secondary hover:text-ink'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="titanium-nav-pill"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: 'spring', stiffness: 320, damping: 34 }}
                  />
                )}
                <span className="relative z-10">{segment.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="justify-self-end flex justify-end gap-2">
          {waterButton}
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
      </motion.header>

      <nav aria-label="Portfolio sections" className="mobile-dock fixed z-50 lg:hidden"
        onPointerLeave={()=>setDockIndex(-1)} onPointerCancel={()=>setDockIndex(-1)}
        onPointerUp={e=>{if(e.pointerType!=='mouse')setDockIndex(-1);}}>
        {[
          ...NAV_SEGMENTS.map(({id,label,icon})=>({id,label,icon,action:()=>scrollToElement(id)})),
          {id:'water',label:'Water across the portfolio',icon:Waves,action:toggleWater},
          {id:'theme',label:mode==='dark'?'Use light mode':'Use dark mode',icon:mode==='dark'?Sun:Moon,action:toggleMode},
        ].map(({id,label,icon:Icon,action},index)=>{
          const lift=reduced||dockIndex<0?0:Math.exp(-.94*(index-dockIndex)**2);
          return <button key={id} type="button" aria-label={label} title={label}
            aria-current={activeSection===id?'location':undefined}
            aria-pressed={id==='water'?siteWater:undefined}
            onPointerEnter={()=>setDockIndex(index)} onPointerDown={()=>setDockIndex(index)}
            onFocus={e=>{if(e.target.matches(':focus-visible'))setDockIndex(index);}}
            onBlur={()=>setDockIndex(-1)} onClick={action}>
            <motion.span animate={{scale:1+.45*lift,y:-lift*9}}
              transition={{type:'spring',stiffness:420,damping:24}}>
              <Icon size={21} strokeWidth={1.8}/>
            </motion.span>
            {activeSection===id && <motion.i layoutId="mobile-active" transition={{duration:reduced?0:.25}}/>}
          </button>;
        })}
      </nav>
    </>
  );
}
