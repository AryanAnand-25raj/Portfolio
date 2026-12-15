'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Layers,
  BrainCircuit,
  ShieldCheck,
  Cpu,
  Sparkles,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';

const DOMAIN_ICONS: Record<string, React.ElementType> = {
  Layers: Layers,
  BrainCircuit: BrainCircuit,
  ShieldCheck: ShieldCheck,
  Cpu: Cpu,
};

export function DomainsSection() {
  return (
    <section className="py-16 px-4 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col items-center text-center mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Core Disciplines
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Domains of Expertise
        </h2>
        <p className="text-zinc-400 text-sm max-w-lg mt-2">
          Key focus areas spanning modern web application engineering, machine learning pipelines, and decentralized systems.
        </p>
      </div>

      {/* Domains Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PORTFOLIO_DATA.domains.map((domain, index) => {
          const Icon = DOMAIN_ICONS[domain.icon] || Layers;

          return (
            <motion.div
              key={domain.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              whileHover={{ y: -4 }}
              className="glass-panel glass-card-hover bg-[#111420]/80 rounded-3xl p-6 sm:p-8 border border-white/10 relative overflow-hidden"
            >
              <div className="flex items-start gap-4">
                <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-indigo-500/20 border border-white/10 text-cyan-400">
                  <Icon className="w-6 h-6" />
                </div>

                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">
                    {domain.title}
                  </h3>
                  <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                    {domain.description}
                  </p>

                  {/* Tech List */}
                  <div className="flex flex-wrap gap-2 mt-5">
                    {domain.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-zinc-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

