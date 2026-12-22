'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MotionPermissionState,
  PassSeasonMode,
  ImpulseVector,
} from './id-pass-types';

type DeviceMotionEventWithPermission = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

interface UseMotionSensorsOptions {
  isVisible: boolean;
  isHidden: boolean;
  reducedMotion: boolean;
  mode: PassSeasonMode;
  onMotionImpulse: (impulse: ImpulseVector, strength: number) => void;
}

function getOrientationAngle(): number {
  if (typeof window === 'undefined') return 0;
  if (window.screen?.orientation && typeof window.screen.orientation.angle === 'number') {
    return window.screen.orientation.angle;
  }
  const legacyOrientation = (window as Window & { orientation?: number }).orientation;
  return typeof legacyOrientation === 'number' ? legacyOrientation : 0;
}

function remapAxesForOrientation(
  ax: number,
  ay: number,
  angleDeg: number
): { x: number; y: number } {
  const norm = ((angleDeg % 360) + 360) % 360;
  if (norm === 90) return { x: ay, y: -ax };
  if (norm === 180) return { x: -ax, y: -ay };
  if (norm === 270) return { x: -ay, y: ax };
  return { x: ax, y: ay };
}

function softLimit(val: number, maxVal: number): number {
  return Math.tanh(val / maxVal) * maxVal;
}

export function useMotionSensors({
  isVisible,
  isHidden,
  reducedMotion,
  mode,
  onMotionImpulse,
}: UseMotionSensorsOptions) {
  const [motionState, setMotionState] = useState<MotionPermissionState>('idle');
  const [motionActive, setMotionActive] = useState(false);

  const callbackRef = useRef(onMotionImpulse);
  callbackRef.current = onMotionImpulse;

  const isFrozenRef = useRef(mode === 'frozen');
  isFrozenRef.current = mode === 'frozen';

  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  const activeRef = useRef(false);

  // Desktop best-effort window.screenX / window.screenY shake sampling
  useEffect(() => {
    if (!isVisible || isHidden || reducedMotion) return;

    let lastX = window.screenX;
    let lastY = window.screenY;
    let lastVx = 0;
    let lastVy = 0;
    let smoothAx = 0;
    let smoothAy = 0;
    let lastTime = performance.now();

    const intervalId = window.setInterval(() => {
      if (reducedRef.current || document.hidden) return;
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      const sx = window.screenX;
      const sy = window.screenY;

      if (dt < 0.02 || dt > 0.25) {
        lastX = sx;
        lastY = sy;
        lastVx = 0;
        lastVy = 0;
        lastTime = now;
        return;
      }

      const vx = (sx - lastX) / dt;
      const vy = (sy - lastY) / dt;
      const rawAx = (vx - lastVx) / dt;
      const rawAy = (vy - lastVy) / dt;

      lastX = sx;
      lastY = sy;
      lastVx = vx;
      lastVy = vy;
      lastTime = now;

      // EMA smoothing + dead zone against multi-monitor jitter
      smoothAx = smoothAx * 0.65 + rawAx * 0.35;
      smoothAy = smoothAy * 0.65 + rawAy * 0.35;

      const deadZone = 420;
      const dzX = Math.abs(smoothAx) > deadZone ? smoothAx : 0;
      const dzY = Math.abs(smoothAy) > deadZone ? smoothAy : 0;
      if (dzX === 0 && dzY === 0) return;

      // Feed opposite acceleration into world space (screen +Y is down, world +Y is up)
      const ix = softLimit(-dzX * 0.00022, 1.8);
      const iy = softLimit(dzY * 0.00022, 1.4);
      const strength = Math.min(1, Math.hypot(ix, iy) / 1.4);

      if (strength > 0.05) {
        callbackRef.current({ x: ix, y: iy, z: -strength * 0.35 }, strength);
      }
    }, 45);

    return () => window.clearInterval(intervalId);
  }, [isVisible, isHidden, reducedMotion]);

  // Mobile DeviceMotion progressive enhancement listener when activated
  useEffect(() => {
    if (!motionActive) return;

    activeRef.current = true;
    const gravityEst = { x: 0, y: 0, z: 0, initialized: false };
    let smoothX = 0;
    let smoothY = 0;
    let smoothZ = 0;
    let lastEventTs = 0;
    let sawValidReading = false;

    const unavailabilityTimer = window.setTimeout(() => {
      if (!sawValidReading && activeRef.current) {
        setMotionState('unavailable');
        setMotionActive(false);
      }
    }, 1800);

    const handleDeviceMotion = (event: DeviceMotionEvent) => {
      if (!activeRef.current || reducedRef.current || document.hidden) return;

      const acc = event.acceleration;
      const accG = event.accelerationIncludingGravity;

      let rawX: number | null = null;
      let rawY: number | null = null;
      let rawZ: number | null = null;

      if (
        acc &&
        (acc.x !== null || acc.y !== null || acc.z !== null)
      ) {
        rawX = acc.x ?? 0;
        rawY = acc.y ?? 0;
        rawZ = acc.z ?? 0;
      } else if (
        accG &&
        (accG.x !== null || accG.y !== null || accG.z !== null)
      ) {
        const gx = accG.x ?? 0;
        const gy = accG.y ?? 0;
        const gz = accG.z ?? 0;
        if (!gravityEst.initialized) {
          gravityEst.x = gx;
          gravityEst.y = gy;
          gravityEst.z = gz;
          gravityEst.initialized = true;
        }
        const alpha = 0.86;
        gravityEst.x = alpha * gravityEst.x + (1 - alpha) * gx;
        gravityEst.y = alpha * gravityEst.y + (1 - alpha) * gy;
        gravityEst.z = alpha * gravityEst.z + (1 - alpha) * gz;
        rawX = gx - gravityEst.x;
        rawY = gy - gravityEst.y;
        rawZ = gz - gravityEst.z;
      }

      if (rawX === null || rawY === null || rawZ === null) return;

      if (!sawValidReading) {
        sawValidReading = true;
        setMotionState('granted');
      }

      const now = performance.now();
      if (now - lastEventTs < 28) return; // Cap injection rate ~35Hz
      lastEventTs = now;

      const remapped = remapAxesForOrientation(rawX, rawY, getOrientationAngle());

      smoothX = smoothX * 0.6 + remapped.x * 0.4;
      smoothY = smoothY * 0.6 + remapped.y * 0.4;
      smoothZ = smoothZ * 0.6 + rawZ * 0.4;

      const deadZone = 0.85;
      const fx = Math.abs(smoothX) > deadZone ? smoothX : 0;
      const fy = Math.abs(smoothY) > deadZone ? smoothY : 0;
      const fz = Math.abs(smoothZ) > deadZone ? smoothZ : 0;
      if (fx === 0 && fy === 0 && fz === 0) return;

      const ix = softLimit(-fx * 0.085, 2.2);
      const iy = softLimit(-fy * 0.075, 1.8);
      const iz = softLimit(-fz * 0.055, 1.4);
      const strength = Math.min(1, Math.hypot(ix, iy, iz) / 1.8);

      if (strength > 0.04) {
        callbackRef.current({ x: ix, y: iy, z: iz }, strength);
      }
    };

    window.addEventListener('devicemotion', handleDeviceMotion);
    return () => {
      activeRef.current = false;
      window.clearTimeout(unavailabilityTimer);
      window.removeEventListener('devicemotion', handleDeviceMotion);
    };
  }, [motionActive]);

  const requestMotionPermission = useCallback(async () => {
    if (typeof window === 'undefined') return;

    const isLocalhost =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    if (!window.isSecureContext && !isLocalhost) {
      setMotionState('https-required');
      return;
    }

    if (typeof DeviceMotionEvent === 'undefined') {
      setMotionState('unavailable');
      return;
    }

    const dm = DeviceMotionEvent as DeviceMotionEventWithPermission;
    if (typeof dm.requestPermission === 'function') {
      setMotionState('prompting');
      try {
        const response = await dm.requestPermission();
        if (response === 'granted') {
          setMotionState('granted');
          setMotionActive(true);
        } else {
          setMotionState('denied');
          setMotionActive(false);
        }
      } catch {
        setMotionState('error');
        setMotionActive(false);
      }
    } else {
      // Android / non-permission-gated Chromium browsers
      setMotionState('listening');
      setMotionActive(true);
    }
  }, []);

  return {
    motionState,
    motionActive,
    requestMotionPermission,
  };
}
