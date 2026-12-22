'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Move, RotateCcw, Sparkles, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { prefersReducedMotion } from '@/lib/web-platform';

interface Movable3DPortraitProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  aspectClassName?: string;
  loading?: 'eager' | 'lazy';
  badge?: React.ReactNode;
  footer?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  /** Disable opening nested pop-up dialog when rendered inside the pop-up itself */
  enablePopupOnClick?: boolean;
  /** Incrementing key triggers a fresh 3D pop-up entrance animation */
  popTriggerKey?: number;
}

/**
 * Background-free interactive 3D & movable portrait with layered Z-depth,
 * spring pop-up entrance, drag movement, keyboard nudging, and a top-layer 3D pop-up view.
 */
export function Movable3DPortrait({
  src,
  fallbackSrc,
  alt,
  aspectClassName = 'aspect-square',
  loading = 'eager',
  badge,
  footer,
  children,
  className,
  enablePopupOnClick = true,
  popTriggerKey = 0,
}: Movable3DPortraitProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const popupDialogRef = useRef<HTMLDialogElement | null>(null);
  const didDragRef = useRef(false);

  const [imgSrc, setImgSrc] = useState(src);
  const [isDragging, setIsDragging] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [dragUnlocked, setDragUnlocked] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(prefersReducedMotion());
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const mq = window.matchMedia('(pointer: coarse)');
      setIsTouchDevice(mq.matches);
      const onChange = (event: MediaQueryListEvent) => setIsTouchDevice(event.matches);
      mq.addEventListener?.('change', onChange);
      return () => mq.removeEventListener?.('change', onChange);
    }
    return undefined;
  }, []);

  // On touchscreens (iPad/phone), keep inline page scrolling free unless user pops up or unlocks 3D move mode
  const canDrag = !enablePopupOnClick || !isTouchDevice || dragUnlocked;

  useEffect(() => {
    setImgSrc(src);
  }, [src]);

  useEffect(() => {
    const dialog = popupDialogRef.current;
    if (!dialog) return;
    if (isPopupOpen) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    }
  }, [isPopupOpen]);

  // Drag position values
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);

  // Pointer tilt values (-0.5 to 0.5)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const springX = useSpring(pointerX, { stiffness: 220, damping: 22 });
  const springY = useSpring(pointerY, { stiffness: 220, damping: 22 });

  const rotateX = useTransform(springY, [-0.5, 0.5], ['16deg', '-16deg']);
  const rotateY = useTransform(springX, [-0.5, 0.5], ['-16deg', '16deg']);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(xPct);
    pointerY.set(yPct);
  };

  const handlePointerLeave = () => {
    if (isDragging) return;
    pointerX.set(0);
    pointerY.set(0);
  };

  const handleReset = (e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    dragX.set(0);
    dragY.set(0);
    pointerX.set(0);
    pointerY.set(0);
    setHasMoved(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = 12;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      dragX.set(Math.max(-64, dragX.get() - step));
      pointerX.set(-0.25);
      setHasMoved(true);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      dragX.set(Math.min(64, dragX.get() + step));
      pointerX.set(0.25);
      setHasMoved(true);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      dragY.set(Math.max(-48, dragY.get() - step));
      pointerY.set(-0.25);
      setHasMoved(true);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      dragY.set(Math.min(48, dragY.get() + step));
      pointerY.set(0.25);
      setHasMoved(true);
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (enablePopupOnClick) {
        e.preventDefault();
        setIsPopupOpen(true);
      }
    } else if (e.key === 'Home' || e.key === 'Escape') {
      handleReset();
    }
  };

  return (
    <>
      <div
        ref={containerRef}
        style={{ perspective: 1200 }}
        className={cn('relative select-none', className)}
      >
        <motion.div
          key={popTriggerKey}
          initial={
            reduced
              ? { opacity: 1 }
              : { opacity: 0, scale: 0.68, y: 38, rotateX: 14, rotateY: -10 }
          }
          whileInView={
            reduced
              ? { opacity: 1 }
              : { opacity: 1, scale: 1, y: 0, rotateX: 0, rotateY: 0 }
          }
          viewport={{ once: true, amount: 0.15 }}
          transition={
            reduced
              ? { duration: 0.01 }
              : { type: 'spring', stiffness: 220, damping: 18 }
          }
          drag={canDrag}
          dragConstraints={{ left: -72, right: 72, top: -54, bottom: 54 }}
          dragElastic={0.22}
          dragMomentum={false}
          onDragStart={() => {
            didDragRef.current = false;
            setIsDragging(true);
          }}
          onDrag={(_, info) => {
            if (Math.abs(info.offset.x) > 5 || Math.abs(info.offset.y) > 5) {
              didDragRef.current = true;
              setHasMoved(true);
            }
            if (reduced) return;
            pointerX.set(Math.max(-0.5, Math.min(0.5, info.offset.x / 120)));
            pointerY.set(Math.max(-0.5, Math.min(0.5, info.offset.y / 120)));
          }}
          onDragEnd={() => {
            setIsDragging(false);
            pointerX.set(0);
            pointerY.set(0);
            window.setTimeout(() => {
              didDragRef.current = false;
            }, 80);
          }}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onClick={() => {
            if (!enablePopupOnClick || didDragRef.current) return;
            setIsPopupOpen(true);
          }}
          onDoubleClick={handleReset}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          role="button"
          aria-label={`${alt} interactive 3D movable cutout portrait. Drag or use arrow keys to move, click or press Enter to pop up in 3D, double-click or press Home to center.`}
          whileDrag={canDrag ? { scale: 1.04 } : undefined}
          style={{
            x: dragX,
            y: dragY,
            rotateX: reduced ? 0 : rotateX,
            rotateY: reduced ? 0 : rotateY,
            transformStyle: 'preserve-3d',
            touchAction: canDrag ? 'none' : 'pan-y',
          }}
          className={cn(
            'relative p-2 focus-visible:outline-none',
            canDrag ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-pointer'
          )}
        >
          {/* Subtle Ambient Glow Behind Transparent Cutout (No Solid Card Box) */}
          <div
            aria-hidden="true"
            style={{ transform: 'translateZ(-28px)' }}
            className="pointer-events-none absolute inset-6 rounded-full bg-brand/20 blur-3xl opacity-75"
          />

          {/* Floating Controls Strip */}
          <div
            style={{ transform: 'translateZ(46px)' }}
            className="absolute right-2 top-2 z-20 flex items-center gap-1.5"
          >
            {hasMoved && (
              <button
                type="button"
                onClick={handleReset}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label="Recenter 3D portrait"
                title="Reset portrait position"
                className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface/90 backdrop-blur-md px-2.5 py-1 font-mono text-[10px] font-medium text-ink shadow-surface-sm hover:border-brand/50"
              >
                <RotateCcw className="h-3 w-3 text-brand" />
                <span>Center</span>
              </button>
            )}
            {enablePopupOnClick && isTouchDevice && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setDragUnlocked((prev) => !prev);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                aria-pressed={dragUnlocked}
                aria-label={dragUnlocked ? 'Lock 3D drag to restore page scroll' : 'Unlock 3D drag mode'}
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium backdrop-blur-md shadow-surface-sm transition-colors',
                  dragUnlocked
                    ? 'border-brand bg-brand text-white'
                    : 'border-hairline bg-surface/90 text-ink hover:border-brand/50'
                )}
              >
                <Move className="h-3 w-3" />
                <span>{dragUnlocked ? 'Done' : 'Move'}</span>
              </button>
            )}
            {enablePopupOnClick && (
              <span
                aria-hidden="true"
                className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface/90 backdrop-blur-md px-2.5 py-1 font-mono text-[10px] text-ink-secondary shadow-surface-sm"
              >
                <Sparkles className="h-3 w-3 text-brand" />
                <span>{isTouchDevice ? 'Tap to Pop' : '3D • Click to Pop'}</span>
              </span>
            )}
          </div>

          {/* Background-Free Elevated 3D Cutout Image */}
          <div
            style={{ transform: 'translateZ(26px)', transformStyle: 'preserve-3d' }}
            className={cn('relative mx-auto w-full', aspectClassName)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imgSrc}
              alt={alt}
              loading={loading}
              decoding="async"
              draggable={false}
              onError={() => {
                if (fallbackSrc && imgSrc !== fallbackSrc) {
                  setImgSrc(fallbackSrc);
                }
              }}
              className="h-full w-full object-contain object-bottom pointer-events-none select-none drop-shadow-[0_24px_34px_rgba(0,0,0,0.45)]"
            />

            {badge && (
              <div
                style={{ transform: 'translateZ(32px)' }}
                className="absolute bottom-2 left-2 right-2 z-10 pointer-events-none flex justify-center"
              >
                {badge}
              </div>
            )}
          </div>

          {footer && (
            <div style={{ transform: 'translateZ(22px)' }} className="relative z-10 mt-2">
              {footer}
            </div>
          )}

          {children}
        </motion.div>
      </div>

      {/* Top-Layer 3D Pop-Up Stage on Click (Background-Free, Retains 3D Tilt & Drag) */}
      {enablePopupOnClick && (
        <dialog
          ref={popupDialogRef}
          aria-label={`${alt} 3D Pop-Up Portrait`}
          onClose={() => setIsPopupOpen(false)}
          onClick={(e) => {
            if (e.target === popupDialogRef.current) {
              setIsPopupOpen(false);
            }
          }}
          className="native-modal m-auto w-full max-w-lg overflow-visible border-0 bg-transparent p-4 text-ink shadow-none"
        >
          {isPopupOpen && (
            <div className="relative flex flex-col items-center">
              <button
                type="button"
                onClick={() => setIsPopupOpen(false)}
                aria-label="Close 3D portrait pop-up"
                className="self-end mb-2 inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface/95 backdrop-blur-xl px-3.5 py-1.5 font-mono text-xs text-ink shadow-surface-md hover:border-brand/50"
              >
                <X className="h-3.5 w-3.5 text-brand" />
                <span>Close</span>
              </button>

              <Movable3DPortrait
                src={src}
                fallbackSrc={fallbackSrc}
                alt={alt}
                aspectClassName="aspect-square max-w-[360px]"
                loading="eager"
                enablePopupOnClick={false}
                popTriggerKey={1}
                className="w-full max-w-[380px]"
                badge={
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface/90 backdrop-blur-xl px-3.5 py-1 font-mono text-[11px] text-ink shadow-surface-md">
                    <Sparkles className="h-3.5 w-3.5 text-brand" />
                    <span>{alt} • Interactive 3D Cutout</span>
                  </span>
                }
              />

              <p className="mt-3 rounded-full border border-hairline bg-surface/90 backdrop-blur-md px-3.5 py-1 font-mono text-[11px] text-ink-secondary shadow-surface-sm">
                Drag photo to move in 3D • Move cursor to tilt • Esc to close
              </p>
            </div>
          )}
        </dialog>
      )}
    </>
  );
}
