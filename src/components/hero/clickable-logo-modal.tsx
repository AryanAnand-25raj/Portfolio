'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Terminal,
  Sparkles,
  Github,
  Linkedin,
  Mail,
  Phone,
  ArrowRight,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';

interface ClickableLogoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExplore: () => void;
}

export function ClickableLogoModal({ isOpen, onClose, onExplore }: ClickableLogoModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-lg glass-panel bg-[#10131e]/95 border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden z-10"
        >
          {/* Ambient Glows */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-600 p-[2px] shadow-glow-cyan">
                <div className="w-full h-full rounded-[14px] bg-[#0c0e17] flex items-center justify-center overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PORTFOLIO_DATA.personal.avatar}
                    alt={PORTFOLIO_DATA.personal.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-[#10131e]"></span>
              </span>
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium">
                <Sparkles className="w-3 h-3" /> System Verified Profile
              </div>
              <h3 className="text-xl font-bold text-white mt-1">
                {PORTFOLIO_DATA.personal.name}
              </h3>
              <p className="text-xs text-zinc-400">
                {PORTFOLIO_DATA.personal.role}
              </p>
            </div>
          </div>

          {/* Quick Terminal Bio */}
          <div className="bg-[#090b12] rounded-2xl p-4 border border-white/10 font-mono text-xs space-y-2 mb-6">
            <div className="flex items-center justify-between text-zinc-500 pb-2 border-b border-white/5">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" /> aryan@portfolio:~
              </span>
              <span>v2.0 (Next.js 15)</span>
            </div>
            <p className="text-zinc-300">
              <span className="text-cyan-400 font-bold">$ whoami:</span> First-year B.Tech CSE student (2025–2029) at Galgotias College of Engineering.
            </p>
            <p className="text-zinc-300">
              <span className="text-indigo-400 font-bold">$ current_focus:</span> Next.js 15 App Router, TypeScript, Python Machine Learning &amp; Linux Cloud.
            </p>
            <p className="text-emerald-400">
              <span className="text-zinc-500">$ status:</span> 🟢 Open for internships, collaborative engineering & software projects.
            </p>
          </div>

          {/* Direct Social Links */}
          <div className="flex items-center justify-between gap-2 mb-6">
            <a
              href={PORTFOLIO_DATA.personal.socials.github}
              target="_blank"
              rel="noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-zinc-300 hover:text-white border border-white/5 transition-all"
            >
              <Github className="w-4 h-4 text-cyan-400" />
              <span>GitHub</span>
            </a>
            <a
              href={PORTFOLIO_DATA.personal.socials.linkedin}
              target="_blank"
              rel="noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-zinc-300 hover:text-white border border-white/5 transition-all"
            >
              <Linkedin className="w-4 h-4 text-blue-400" />
              <span>LinkedIn</span>
            </a>
            <a
              href={`mailto:${PORTFOLIO_DATA.personal.email}`}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-zinc-300 hover:text-white border border-white/5 transition-all"
            >
              <Mail className="w-4 h-4 text-emerald-400" />
              <span>Email</span>
            </a>
          </div>

          {/* Action Button */}
          <div className="flex gap-3">
            <button
              onClick={() => {
                onClose();
                onExplore();
              }}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 text-white font-medium text-sm shadow-glow-cyan hover:opacity-95 transition-opacity"
            >
              <span>Enter Portfolio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={`tel:${PORTFOLIO_DATA.personal.phone.replace(/\s+/g, '')}`}
              className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition-colors"
              title="Call or WhatsApp"
            >
              <Phone className="w-5 h-5 text-emerald-400" />
            </a>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

