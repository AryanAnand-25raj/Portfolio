'use client';

import React, { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Terminal,
  ArrowDown,
  Github,
  Linkedin,
  Code,
  Compass,
  Cpu,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { ClickableLogoModal } from './clickable-logo-modal';

export function InteractiveHero() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 3D Card tilt motion hooks
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 200, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 200, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['10deg', '-10deg']);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-10deg', '10deg']);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;

    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handleLogoClick = () => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.4 },
        colors: ['#00f2fe', '#4facfe', '#8a2be2', '#10b981'],
      });
    } catch {
      // safe fallback if canvas-confetti is not rendered
    }
    setIsModalOpen(true);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="hero-legacy" className="relative min-h-[92vh] flex items-center justify-center pt-24 pb-16 px-4">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-gradient-to-tr from-cyan-600/15 via-indigo-600/15 to-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl w-full mx-auto relative z-10 flex flex-col items-center">
        
        {/* Next.js Tech Stack Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-pill mb-6 text-xs text-zinc-300 shadow-sm"
        >
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="font-mono text-cyan-300">Next.js 15</span>
          <span className="text-zinc-500">•</span>
          <span>Interactive Portfolio Architecture</span>
        </motion.div>

        {/* 3D Interactive Card-like Introduction */}
        <motion.div
          style={{
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
          }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="w-full glass-panel bg-[#10131e]/80 border-white/10 rounded-3xl p-6 sm:p-10 shadow-ios-glass relative overflow-hidden backdrop-blur-2xl"
        >
          {/* Subtle card grid effect */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 sm:gap-8">
            
            {/* Interactive Clickable Logo / Avatar Hub */}
            <div className="relative flex flex-col items-center group">
              <motion.button
                onClick={handleLogoClick}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative cursor-pointer p-1 rounded-3xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-600 shadow-glow-cyan focus:outline-none"
                title="Click to Enter / Explore Profile"
              >
                {/* Outer animated ripple */}
                <div className="absolute -inset-2 rounded-3xl bg-cyan-500/20 blur-md group-hover:bg-cyan-500/40 transition-all animate-pulse-slow" />
                
                {/* Logo Frame */}
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-[22px] bg-[#0c0e18] flex items-center justify-center overflow-hidden border border-white/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PORTFOLIO_DATA.personal.avatar}
                    alt={PORTFOLIO_DATA.personal.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  
                  {/* Hover Overlay Hint */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity duration-300">
                    <Sparkles className="w-5 h-5 text-cyan-300 animate-spin-slow mb-1" />
                    <span className="text-[10px] font-mono tracking-wider font-semibold text-cyan-200">
                      CLICK TO ENTER
                    </span>
                  </div>
                </div>
              </motion.button>

              <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] text-zinc-400 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Click logo to inspect
              </div>
            </div>

            {/* Profile Intro Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-zinc-300 mb-3">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                <span>@{PORTFOLIO_DATA.personal.handle}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                Hi, I&apos;m{' '}
                <span className="bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                  {PORTFOLIO_DATA.personal.name}
                </span>
              </h1>

              <p className="text-sm sm:text-base text-zinc-300 mt-2 font-medium">
                {PORTFOLIO_DATA.personal.role}
              </p>

              <p className="text-xs sm:text-sm text-zinc-400 mt-3 leading-relaxed max-w-xl">
                {PORTFOLIO_DATA.personal.bio}
              </p>

              {/* Quick Specs Badges */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-4">
                <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] text-zinc-300 font-mono flex items-center gap-1">
                  <Code className="w-3 h-3 text-cyan-400" /> Next.js 15 & React 19
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] text-zinc-300 font-mono flex items-center gap-1">
                  <Cpu className="w-3 h-3 text-indigo-400" /> B.Tech CSE (Galgotias)
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] text-zinc-300 font-mono flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-400" /> ML Cert (Grade A)
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-6">
                <button
                  onClick={() => scrollToSection('projects')}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-medium text-xs sm:text-sm shadow-glow-cyan hover:opacity-95 transition-all"
                >
                  <Compass className="w-4 h-4" />
                  <span>Explore Projects</span>
                </button>

                <button
                  onClick={() => scrollToSection('contact')}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 font-medium text-xs sm:text-sm transition-all"
                >
                  <span>Connect With Me</span>
                </button>

                <a
                  href={PORTFOLIO_DATA.personal.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition-colors"
                  title="View GitHub"
                >
                  <Github className="w-4 h-4" />
                </a>

                <a
                  href={PORTFOLIO_DATA.personal.socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition-colors"
                  title="View LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Scroll down indicator */}
        <motion.button
          onClick={() => scrollToSection('about')}
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="mt-8 flex flex-col items-center gap-1 text-zinc-500 hover:text-zinc-300 transition-colors text-xs font-mono"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="w-4 h-4 text-cyan-400" />
        </motion.button>
      </div>

      {/* Clickable Logo Modal Dialog */}
      <ClickableLogoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onExplore={() => scrollToSection('about')}
      />
    </section>
  );
}

