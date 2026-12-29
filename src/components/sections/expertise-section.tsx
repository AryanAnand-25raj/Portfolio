'use client';

import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Code2,
  Layers,
  Server,
  Database,
  Wrench,
  BarChart3,
  Cloud,
  Cpu,
  BrainCircuit,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { cn } from '@/lib/utils';
import { SPRING_NAV, VIEWPORT_CONFIG } from '@/lib/animations';

const TECH_ICONS: Record<string, React.ElementType> = {
  Programming: Code2,
  Frontend: Layers,
  Backend: Server,
  Database: Database,
  Tools: Wrench,
  'Data Science': BarChart3,
  Cloud: Cloud,
};

const DOMAIN_ICONS = {
  Layers,
  Server,
  Cloud,
  Cpu,
  BrainCircuit,
};

export function ExpertiseSection() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = PORTFOLIO_DATA.techCategories;
  const visibleCategories =
    selectedCategory === 'All'
      ? categories
      : categories.filter((c) => c.title === selectedCategory);

  return (
    <section id="stack" className="py-24 px-4 max-w-6xl mx-auto scroll-mt-24">
      <div className="flex flex-col items-start mb-6 gap-4">
        <div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink">
            Technical <em className="text-brand">skills</em>
          </h2>

            <p className="text-ink-secondary text-sm sm:text-base max-w-xl mt-2">
              I use these tools in coursework, side projects and deployment practice.
            </p>

        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl border border-hairline bg-surface shadow-surface-sm">
          {['All', ...categories.map((c) => c.title)].map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'relative px-3 py-1.5 rounded-xl font-mono text-[11px] transition-colors',
                  isSelected
                    ? 'text-brand-fg font-semibold'
                    : 'text-ink-secondary hover:text-ink hover:bg-surface-alt'
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId="stack-category-pill"
                    transition={SPRING_NAV}
                    className="absolute inset-0 rounded-xl bg-brand shadow-brand-glow"
                  />
                )}
                <span className="relative z-10">{({ Programming:'Languages', Database:'Databases', Cloud:'Cloud & DevOps', Tools:'Developer Tools' } as Record<string,string>)[cat] ?? cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="discipline-grid">
        {visibleCategories.map((category,i)=>(
          <Discipline key={category.title} index={i} icon={TECH_ICONS[category.title] || Code2}
            title={category.title} description={category.description} items={category.items}/>
        ))}
      </div>

      <div id="domains" className="mt-12 scroll-mt-24">
        <p className="eyebrow">Technical Interests &amp; Focus Areas</p>
        <h3 className="font-serif text-4xl md:text-5xl mt-2 mb-6">Engineering <em>domains</em></h3>
        <div className="discipline-grid">
          {PORTFOLIO_DATA.domains.map((domain,i)=>(
            <Discipline key={domain.title} index={i} icon={DOMAIN_ICONS[domain.icon]}
              title={domain.title} description={domain.description} items={domain.technologies} focus={domain.focusTag}/>
          ))}
        </div>
      </div>
    </section>
  );
}

function Discipline({icon:Icon,title,description,items,index,focus}:{
  icon:React.ElementType;title:string;description:string;items:string[];index:number;focus?:string;
}){
  const reduced=useReducedMotion();
  const Heading=focus?'h4':'h3';
  const words=title.split(' ');
  return <motion.article
    initial={reduced?false:{opacity:0,y:12}} whileInView={{opacity:1,y:0}}
    viewport={VIEWPORT_CONFIG} transition={{duration:.38,delay:(index%3)*.055}}>
    <Heading>
      <Icon size={40} strokeWidth={1.45} aria-hidden="true"/>
      <span><strong>{words[0]}</strong> {words.slice(1).join(' ')}</span>
    </Heading>
    <div className="code-note">
      <span aria-hidden="true">&lt;{Heading}&gt;</span>
      <div>
        {focus && <small>{focus}</small>}
        <p>{description}</p>
        <p className="mt-3 text-brand">{items.join(' · ')}</p>
      </div>
      <span aria-hidden="true">&lt;/{Heading}&gt;</span>
    </div>
  </motion.article>;
}
