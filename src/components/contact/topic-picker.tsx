'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BriefcaseBusiness, Check, ChevronDown, Cloud, CodeXml, GitBranch, Mail, Sparkles } from 'lucide-react';
import { INQUIRY_TYPES } from '@/lib/inquiries';

const icons = [CodeXml, BriefcaseBusiness, Sparkles, Cloud, GitBranch, Mail];

export function TopicPicker({ value, disabled, onChange }: {
  value: string; disabled: boolean; onChange: (topic: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const selected = INQUIRY_TYPES.indexOf(value);
  const Icon = icons[selected] ?? Mail;
  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function focusItem(index: number) {
    const count = INQUIRY_TYPES.length;
    list.current?.querySelectorAll('button')[(index + count) % count]?.focus();
  }
  return <div className="topic-picker" onBlur={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  }} onKeyDown={e => {
    if (open && e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  }}>
    <span id="topic-label">What’s this about?</span>
    <button ref={trigger} type="button" className="topic-current" disabled={disabled}
      aria-labelledby="topic-label topic-value" aria-expanded={open} aria-controls="topic-options"
      onClick={e => {e.currentTarget.focus({preventScroll:true});setOpen(!open);}} onKeyDown={e => {
        if (['ArrowDown','ArrowUp'].includes(e.key)) {
          e.preventDefault();
          if (open) focusItem(selected);
          else setOpen(true);
        }
      }}>
      <Icon/><span id="topic-value">{value}</span><ChevronDown/>
    </button>
    <div id="topic-options" ref={list} inert={!open}>
      <AnimatePresence>
        {open && <motion.div className="topic-list" role="group" aria-labelledby="topic-label"
          initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}
          transition={{duration:reduced ? 0 : .26, ease:[.22,1,.36,1]}}>
          {INQUIRY_TYPES.map((topic, index) => {
            const Glyph = icons[index];
            return <motion.button type="button" key={topic} aria-pressed={topic === value}
              onMouseDown={e=>e.preventDefault()} disabled={disabled} initial={reduced ? false : {y:-16,opacity:0,rotateX:14}}
              animate={{y:0,opacity:1,rotateX:0}} transition={{duration:.26,delay:index*.035}}
              onClick={() => {onChange(topic);close();}} onKeyDown={e => {
                const destinations: Record<string, number> = {ArrowUp:index-1,ArrowDown:index+1,Home:0,End:INQUIRY_TYPES.length-1};
                if (Object.hasOwn(destinations,e.key)) {
                  e.preventDefault();
                  focusItem(destinations[e.key]);
                }
              }}>
              <Glyph/><span>{topic}</span>{topic === value && <Check/>}
            </motion.button>;
          })}
        </motion.div>}
      </AnimatePresence>
    </div>
  </div>;
}
