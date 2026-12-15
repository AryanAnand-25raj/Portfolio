'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePortfolioTheme } from '@/context/theme-context';

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  maxOpacity: number;
  color: string;
  pulseRate: number;
  angle: number;
}

export function InteractiveBackground() {
  const { mode } = usePortfolioTheme();
  const [mousePosition, setMousePosition] = useState({ x: -500, y: -500 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId = 0;
    let resizeTimer = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!canvas) return;
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      }, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const isLight = mode === 'light';
    const colors = isLight
      ? ['#426B55', '#61758A', '#5F5F5B', '#E4E1DA']
      : ['#9DBFA9', '#9FB2C4', '#AAA9A2', '#30312D'];

    const particles: Particle[] = Array.from({ length: 30 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.8 + 0.8,
      speedX: (Math.random() - 0.5) * 0.3,
      speedY: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * (isLight ? 0.22 : 0.32) + 0.06,
      maxOpacity: isLight ? 0.3 : 0.45,
      color: colors[Math.floor(Math.random() * colors.length)],
      pulseRate: Math.random() * 0.02 + 0.008,
      angle: Math.random() * Math.PI * 2,
    }));

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 115) {
            const alpha = (1 - dist / 115) * (isLight ? 0.07 : 0.09);
            ctx.strokeStyle = isLight
              ? `rgba(79, 70, 229, ${alpha})`
              : `rgba(99, 102, 241, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      for (const p of particles) {
        p.angle += p.pulseRate;
        const alpha = Math.max(0.04, Math.min(p.maxOpacity, p.opacity + Math.sin(p.angle) * 0.12));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (!prefersReducedMotion) {
          p.x += p.speedX;
          p.y += p.speedY;
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        }
      }

      if (!prefersReducedMotion && !document.hidden) {
        animationFrameId = requestAnimationFrame(drawFrame);
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !prefersReducedMotion && animationFrameId === 0) {
        animationFrameId = requestAnimationFrame(drawFrame);
      } else if (document.hidden && animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    drawFrame();

    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.clearTimeout(resizeTimer);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [mode]);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none bg-canvas transition-colors duration-300">
      {/* Hairline Architectural Grid */}
      <div
        className="absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_20%,#000_50%,transparent_100%)]"
        style={{
          backgroundImage:
            mode === 'light'
              ? 'linear-gradient(to right, rgba(15,23,42,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.04) 1px, transparent 1px)'
              : 'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      {/* Top Subtle Brand Ambient Glow */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[880px] h-[440px] rounded-full bg-brand/10 blur-3xl" />

      {/* Interactive Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Cursor-Responsive Soft Glow */}
      <div
        className="absolute w-[520px] h-[520px] rounded-full blur-[150px] opacity-10 transition-transform duration-200 ease-out bg-brand"
        style={{
          transform: `translate(${mousePosition.x - 260}px, ${mousePosition.y - 260}px)`,
        }}
      />
    </div>
  );
}
