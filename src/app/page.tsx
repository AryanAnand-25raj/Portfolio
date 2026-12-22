'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { startViewTransitionSafe } from '@/lib/web-platform';
import { IosNavbar } from '@/components/navbar/ios-navbar';
import { InteractiveBackground } from '@/components/background/interactive-background';
import { DigitalIdCard } from '@/components/intro/digital-id-card';
import { AboutSection } from '@/components/sections/about-section';
import { IdPassSection } from '@/components/id-pass/id-pass-section';
import { ExpertiseSection } from '@/components/sections/expertise-section';
import { ProjectsSection } from '@/components/projects/projects-section';
import { LearningJourney } from '@/components/sections/learning-journey';
import { AchievementsSection } from '@/components/sections/achievements-section';
import { ContactSection } from '@/components/contact/contact-section';
import { Footer } from '@/components/footer';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { MagneticWrapper } from '@/components/ui/magnetic-button';
import { RotatingRole } from '@/components/ui/rotating-role';
import { Movable3DPortrait } from '@/components/ui/movable-3d-portrait';
import {
  pageTransition,
  staggerContainer,
  staggerChildren,
  blurSharp,
} from '@/lib/animations';
import {
  ArrowRight,
  Mail,
  Github,
  CreditCard,
  Terminal,
  Cloud,
  Cpu,
} from 'lucide-react';

export default function HomePage() {
  const [isPortfolioOpen, setIsPortfolioOpen] = useState(false);
  const [photoPopKey, setPhotoPopKey] = useState(0);
  const pendingScrollIdRef = useRef<string | null>(null);

  useEffect(() => {
    // Open main portfolio automatically when visiting a deep-linked section/filter URL
    const params = new URLSearchParams(window.location.search);
    if (
      params.has('project') ||
      params.has('q') ||
      params.has('cat') ||
      params.has('tags') ||
      params.has('sort') ||
      (window.location.hash && window.location.hash !== '#home')
    ) {
      setIsPortfolioOpen(true);
      setPhotoPopKey((k) => k + 1);
    }

    const onHashChange = () => {
      if (window.location.hash === '#home' || window.location.hash === '') {
        setPhotoPopKey((k) => k + 1);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!isPortfolioOpen || !pendingScrollIdRef.current) return;
    const targetId = pendingScrollIdRef.current;
    let attempts = 0;
    let timerId = 0;

    const tryScroll = () => {
      const el = document.getElementById(targetId);
      if (el) {
        pendingScrollIdRef.current = null;
        const headerOffset = 90;
        const elementPosition = el.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        return;
      }
      if (attempts < 20) {
        attempts += 1;
        timerId = window.setTimeout(tryScroll, 80);
      } else {
        pendingScrollIdRef.current = null;
      }
    };

    timerId = window.setTimeout(tryScroll, 120);
    return () => window.clearTimeout(timerId);
  }, [isPortfolioOpen]);

  const handleOpenPortfolio = () => {
    pendingScrollIdRef.current = null;
    startViewTransitionSafe(() => {
      setIsPortfolioOpen(true);
      setPhotoPopKey((k) => k + 1);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleOpenAquaPass = () => {
    pendingScrollIdRef.current = 'id-pass';
    setIsPortfolioOpen(true);
    setPhotoPopKey((k) => k + 1);
  };

  const handleBackToCard = () => {
    startViewTransitionSafe(() => {
      setIsPortfolioOpen(false);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const headerOffset = 90;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-canvas text-ink overflow-x-clip transition-colors duration-300">
        <InteractiveBackground />

        <AnimatePresence mode="wait">
          {!isPortfolioOpen ? (
            <motion.div
              key="id-card-stage"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04, y: -16 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10"
            >
              <DigitalIdCard
                onEnter={handleOpenPortfolio}
                onSkip={handleOpenPortfolio}
                onOpenAquaPass={handleOpenAquaPass}
              />
            </motion.div>
          ) : (
            <motion.div
              key="main-portfolio-stage"
              variants={pageTransition}
              initial="initial"
              animate="animate"
              exit="exit"
              className="relative z-10"
            >
              <IosNavbar onShowCard={handleBackToCard} />

              <main id="home" className="pt-20 md:pt-28">
                {/* 1. HERO SECTION */}
                <section className="py-16 sm:py-24 px-4 max-w-6xl mx-auto">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                    {/* Left: Staggered Text Reveal & Magnetic CTAs (7 cols) */}
                    <motion.div
                      variants={staggerContainer}
                      initial="hidden"
                      animate="visible"
                      className="lg:col-span-7 text-center lg:text-left"
                    >
                      <motion.div
                        variants={staggerChildren}
                        className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-surface px-3.5 py-1.5 font-mono text-xs text-brand shadow-surface-sm mb-6"
                      >
                        <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
                        <span>{PORTFOLIO_DATA.personal.status}</span>
                      </motion.div>

                      <motion.p
                        variants={staggerChildren}
                        className="font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-ink-secondary"
                      >
                        {PORTFOLIO_DATA.personal.title}
                      </motion.p>

                      <motion.h1
                        variants={blurSharp}
                        className="mt-3 text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] text-ink leading-[1.06]"
                      >
                        ARYAN ANAND
                        <span className="block mt-2 text-2xl sm:text-3xl md:text-4xl font-semibold text-brand">
                          <RotatingRole
                            roles={[
                              'Web Development Foundations.',
                              'Python ML Explorer.',
                              'MERN Stack Learner.',
                            ]}
                          />
                        </span>
                      </motion.h1>

                      <motion.p
                        variants={staggerChildren}
                        className="mt-5 text-sm sm:text-base leading-relaxed text-ink-secondary max-w-2xl mx-auto lg:mx-0"
                      >
                        {PORTFOLIO_DATA.personal.headline}
                      </motion.p>

                      <motion.div
                        variants={staggerChildren}
                        className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3.5"
                      >
                        <MagneticWrapper>
                          <button
                            type="button"
                            onClick={() => scrollToSection('projects')}
                            className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-brand-fg shadow-brand-glow transition-all duration-200 hover:bg-brand-hover active:scale-[0.98]"
                          >
                            <span>View Projects</span>
                            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                          </button>
                        </MagneticWrapper>

                        <MagneticWrapper strength={0.16}>
                          <button
                            type="button"
                            onClick={() => scrollToSection('contact')}
                            className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-6 py-3 text-sm font-medium text-ink shadow-surface-sm transition-all duration-200 hover:border-brand/50 hover:bg-surface-alt active:scale-[0.98]"
                          >
                            <Mail className="h-4 w-4 text-brand" />
                            <span>Contact Me</span>
                          </button>
                        </MagneticWrapper>

                        <a
                          href={PORTFOLIO_DATA.personal.socials.github}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface/80 px-4 py-3 font-mono text-xs text-ink-secondary shadow-surface-sm transition-colors duration-200 hover:border-brand/40 hover:text-ink"
                        >
                          <Github className="h-4 w-4" />
                          <span>GitHub</span>
                        </a>

                        <button
                          type="button"
                          onClick={handleBackToCard}
                          className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface/80 px-4 py-3 font-mono text-xs text-brand shadow-surface-sm transition-colors duration-200 hover:border-brand/40"
                          title="Return to Portfolio Card"
                        >
                          <CreditCard className="h-4 w-4" />
                          <span>ID Card</span>
                        </button>
                      </motion.div>
                    </motion.div>

                    {/* Right: Background-Free 3D Movable & Pop-Up Portrait (5 cols) */}
                    <div className="lg:col-span-5 relative mx-auto w-full max-w-sm">
                      <Movable3DPortrait
                        src={PORTFOLIO_DATA.personal.avatarCutout}
                        fallbackSrc={PORTFOLIO_DATA.personal.avatar}
                        alt={PORTFOLIO_DATA.personal.name}
                        aspectClassName="aspect-square"
                        loading="eager"
                        popTriggerKey={photoPopKey}
                        footer={
                          <div className="flex items-center justify-between rounded-2xl border border-hairline bg-surface/90 backdrop-blur-xl px-4 py-3 shadow-surface-md">
                            <div>
                              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
                                B.Tech CSE • AKTU
                              </p>
                              <p className="text-sm font-semibold text-ink">
                                Galgotias College (2025–2029)
                              </p>
                            </div>
                            <span className="rounded-xl border border-brand/30 bg-brand/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-brand">
                              AA // PORTFOLIO
                            </span>
                          </div>
                        }
                      >
                        <motion.div
                          animate={{ y: [0, -6, 0] }}
                          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                          style={{ transform: 'translateZ(48px)' }}
                          className="pointer-events-none hidden sm:flex items-center gap-2 rounded-2xl border border-hairline bg-surface/95 backdrop-blur-xl px-3.5 py-2 shadow-surface-md absolute -left-6 top-8"
                        >
                          <Terminal className="h-4 w-4 text-brand" />
                          <span className="font-mono text-[11px] text-ink">HTML, CSS &amp; JavaScript</span>
                        </motion.div>

                        <motion.div
                          animate={{ y: [0, 6, 0] }}
                          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                          style={{ transform: 'translateZ(52px)' }}
                          className="pointer-events-none hidden sm:flex items-center gap-2 rounded-2xl border border-hairline bg-surface/95 backdrop-blur-xl px-3.5 py-2 shadow-surface-md absolute -right-5 bottom-24"
                        >
                          <Cloud className="h-4 w-4 text-brand" />
                          <span className="font-mono text-[11px] text-ink">MERN Stack</span>
                        </motion.div>

                        <motion.div
                          animate={{ y: [0, -5, 0] }}
                          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                          style={{ transform: 'translateZ(44px)' }}
                          className="pointer-events-none hidden sm:flex items-center gap-2 rounded-2xl border border-hairline bg-surface/95 backdrop-blur-xl px-3.5 py-2 shadow-surface-md absolute -left-4 bottom-20"
                        >
                          <Cpu className="h-4 w-4 text-brand" />
                          <span className="font-mono text-[11px] text-ink">Python ML</span>
                        </motion.div>
                      </Movable3DPortrait>
                    </div>
                  </div>
                </section>

                <AboutSection />
                <IdPassSection />
                <ExpertiseSection />
                <ProjectsSection />
                <LearningJourney />
                <AchievementsSection />
                <ContactSection />
              </main>

              <Footer />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
