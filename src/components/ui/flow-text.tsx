'use client';

import { useEffect, useRef } from 'react';

interface FlowTextProps {
  href: string;
  label: string;
  speed: number;
  dy?: number;
}

// Measure one repeat in SVG units, so the loop stays seamless as fonts load.
export function FlowText({ href, label, speed, dy = 0 }: FlowTextProps) {
  const measure = useRef<SVGTextElement>(null);
  const target = useRef<SVGTextPathElement>(null);
  const unit = label + '\u00a0 · \u00a0';

  useEffect(() => {
    const sample = measure.current;
    const text = target.current;
    const svg = text?.ownerSVGElement;
    const path = svg?.querySelector<SVGPathElement>(href);
    if (!sample || !text || !svg || !path) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let frame = 0;
    let lastTime = 0;
    let lastScroll = 0;
    let offset = 0;
    let width = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(now - lastTime, 64) / 1000;
      const scroll = Math.min(50, Math.abs(window.scrollY - lastScroll));
      lastTime = now;
      lastScroll = window.scrollY;
      offset = (offset + speed * (elapsed + scroll * .002)) % width;
      text.setAttribute('startOffset', String(offset > 0 ? offset - width : offset));
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      if (reduced.matches) text.setAttribute('startOffset', '0');
      if (!visible || reduced.matches || !width) return;
      lastTime = performance.now();
      lastScroll = window.scrollY;
      frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(() => {
      width = sample.getComputedTextLength();
      if (width) {
        text.textContent = unit.repeat(2 + Math.ceil(path.getTotalLength() / width));
        offset %= width;
      }
      sync();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resize.observe(sample);
    observer.observe(svg);
    reduced.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      reduced.removeEventListener('change', sync);
    };
  }, [href, unit, speed]);

  return <>
    <text ref={measure} visibility="hidden">{unit}</text>
    <text dy={dy}><textPath ref={target} href={href}>{unit.repeat(3)}</textPath></text>
  </>;
}
