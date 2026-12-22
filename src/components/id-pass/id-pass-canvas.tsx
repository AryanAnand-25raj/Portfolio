'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RapierRigidBody,
  RigidBody,
  useRapier,
  useRopeJoint,
  useSphericalJoint,
} from '@react-three/rapier';
import {
  ID_PASS_PHYSICS_CONFIG,
  IdPassSimHandle,
  ImpulseVector,
  PassSeasonMode,
} from './id-pass-types';
import { createIdPassCreditCardTextures } from './create-pass-texture';

function createRoundedCardShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  s.moveTo(-hw + radius, -hh);
  s.lineTo(hw - radius, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + radius);
  s.lineTo(hw, hh - radius);
  s.quadraticCurveTo(hw, hh, hw - radius, hh);
  s.lineTo(-hw + radius, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - radius);
  s.lineTo(-hw, -hh + radius);
  s.quadraticCurveTo(-hw, -hh, -hw + radius, -hh);
  return s;
}

interface IdPassCanvasProps {
  themeMode: 'light' | 'dark';
  seasonMode: PassSeasonMode;
  crackLevel: number;
  isVisible: boolean;
  isHidden: boolean;
  reducedMotion: boolean;
  simHandleRef: React.MutableRefObject<IdPassSimHandle | null>;
  onTapPass: () => void;
  onWebGLFailure: () => void;
}

const CAUSTIC_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CAUSTIC_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uFrost;
  uniform float uCracks;
  uniform float uIsDark;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 uv = vUv;
    float wave = sin(uv.x * 10.0 + uTime * 1.15) * cos(uv.y * 8.0 - uTime * 0.9);
    float n1 = noise(uv * 5.0 + vec2(uTime * 0.14, -uTime * 0.11));
    float n2 = noise(uv * 9.0 - vec2(uTime * 0.18, uTime * 0.12));
    float caustic = smoothstep(0.62, 0.98, n1 * 0.6 + n2 * 0.4 + wave * 0.12);

    // Depth vertical gradient (oceanic teal in dark, crisp aqua-teal in light)
    vec3 deepCol = mix(vec3(0.06, 0.22, 0.30), vec3(0.02, 0.08, 0.13), uIsDark);
    vec3 topCol = mix(vec3(0.16, 0.44, 0.52), vec3(0.05, 0.18, 0.24), uIsDark);
    vec3 col = mix(deepCol, topCol, smoothstep(0.0, 1.0, uv.y));
    col += vec3(0.18, 0.55, 0.60) * caustic * 0.28 * (1.0 - uFrost * 0.65);

    // Radial rim frost crystallization during seasonal freeze mode
    vec2 centered = uv - 0.5;
    float radial = length(centered * vec2(1.0, 0.85));
    float frostEdge = smoothstep(0.24, 0.68, radial + (n2 - 0.5) * 0.18) * uFrost;
    col = mix(col, vec3(0.76, 0.91, 0.98), frostEdge * 0.55);

    gl_FragColor = vec4(col, 0.92);
  }
`;

const ICE_OVERLAY_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uFrost;
  uniform float uCracks;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    if (uFrost <= 0.01) {
      // Ultra subtle animated water refraction shimmer at very low alpha so card stays sharp
      float ripple = sin(vUv.y * 22.0 + uTime * 1.4) * sin(vUv.x * 16.0 - uTime * 1.1);
      float alpha = max(0.0, ripple) * 0.035;
      gl_FragColor = vec4(0.65, 0.95, 0.98, alpha);
      return;
    }

    vec2 p = vUv - 0.5;
    float edgeDist = max(abs(p.x) * 1.08, abs(p.y));
    float crystal = noise(vUv * 18.0);
    float rim = smoothstep(0.28, 0.54, edgeDist + crystal * 0.14) * uFrost;

    // Procedural branching fracture lines weighted toward perimeter + middle cracks as stress grows
    float angle = atan(p.y, p.x);
    float spoke = abs(sin(angle * 7.0 + noise(p * 10.0) * 1.6));
    float crackLine = smoothstep(0.045, 0.0, spoke - 0.01) * smoothstep(0.12, 0.45, length(p));
    float cracks = crackLine * uCracks * uFrost;

    vec3 iceColor = mix(vec3(0.74, 0.92, 0.99), vec3(0.95, 0.99, 1.0), cracks);
    float alpha = clamp(rim * 0.42 + cracks * 0.72, 0.0, 0.78);
    gl_FragColor = vec4(iceColor, alpha);
  }
`;

interface DemandLoopDriverProps {
  activeRef: React.MutableRefObject<boolean>;
  wakeUntilRef: React.MutableRefObject<number>;
  isVisible: boolean;
  isHidden: boolean;
  reducedMotion: boolean;
  seasonMode: PassSeasonMode;
}

function DemandLoopDriver({
  activeRef,
  wakeUntilRef,
  isVisible,
  isHidden,
  reducedMotion,
  seasonMode,
}: DemandLoopDriverProps) {
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    if (!isVisible || isHidden) return;

    let rafId = 0;
    const tick = () => {
      const now = performance.now();
      const shouldStep =
        activeRef.current ||
        now < wakeUntilRef.current ||
        (!reducedMotion && seasonMode === 'underwater');

      if (shouldStep) {
        invalidate();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    invalidate();
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeRef, wakeUntilRef, isVisible, isHidden, reducedMotion, seasonMode, invalidate]);

  return null;
}

interface TankContextProps {
  themeMode: 'light' | 'dark';
  seasonMode: PassSeasonMode;
  crackLevel: number;
  reducedMotion: boolean;
  isVisible: boolean;
  isHidden: boolean;
  simHandleRef: React.MutableRefObject<IdPassSimHandle | null>;
  activeSimRef: React.MutableRefObject<boolean>;
  wakeUntilRef: React.MutableRefObject<number>;
  onTapPass: () => void;
  onWebGLFailure: () => void;
}

function UnderwaterTankContent({
  themeMode,
  seasonMode,
  crackLevel,
  reducedMotion,
  isVisible,
  isHidden,
  simHandleRef,
  activeSimRef,
  wakeUntilRef,
  onTapPass,
  onWebGLFailure,
}: TankContextProps) {
  const { gl, camera, invalidate } = useThree();
  const { rapier } = useRapier();

  // Fixed anchor + 4 rope segments + badge rigid body (refs only; never stored in React state)
  const anchorRef = useRef<RapierRigidBody>(null!);
  const seg0Ref = useRef<RapierRigidBody>(null!);
  const seg1Ref = useRef<RapierRigidBody>(null!);
  const seg2Ref = useRef<RapierRigidBody>(null!);
  const seg3Ref = useRef<RapierRigidBody>(null!);
  const cardRef = useRef<RapierRigidBody>(null!);

  const segRefs = useMemo(() => [seg0Ref, seg1Ref, seg2Ref, seg3Ref], []);

  const segLen = ID_PASS_PHYSICS_CONFIG.ropeSegmentLength;
  useRopeJoint(anchorRef, seg0Ref, [[0, 0, 0], [0, 0, 0], segLen]);
  useRopeJoint(seg0Ref, seg1Ref, [[0, 0, 0], [0, 0, 0], segLen]);
  useRopeJoint(seg1Ref, seg2Ref, [[0, 0, 0], [0, 0, 0], segLen]);
  useRopeJoint(seg2Ref, seg3Ref, [[0, 0, 0], [0, 0, 0], segLen]);
  useSphericalJoint(seg3Ref, cardRef, [[0, -0.05, 0], [0, 0.80, 0]]);

  // Pre-allocated math objects for zero-GC per-frame updates
  const dragStateRef = useRef<{
    isDragging: boolean;
    pointerId: number | null;
    startClientX: number;
    startClientY: number;
    movedPx: number;
    lastMoveTs: number;
    grabOffset: THREE.Vector3;
    targetWorld: THREE.Vector3;
    prevWorld: THREE.Vector3;
    releaseVel: THREE.Vector3;
    dragPlane: THREE.Plane;
  }>({
    isDragging: false,
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    movedPx: 0,
    lastMoveTs: 0,
    grabOffset: new THREE.Vector3(),
    targetWorld: new THREE.Vector3(),
    prevWorld: new THREE.Vector3(),
    releaseVel: new THREE.Vector3(),
    dragPlane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
  });

  const impulseQueueRef = useRef<ImpulseVector>({ x: 0, y: 0, z: 0 });
  const tempRaycaster = useMemo(() => new THREE.Raycaster(), []);
  const tempNdc = useMemo(() => new THREE.Vector2(), []);
  const tempHit = useMemo(() => new THREE.Vector3(), []);
  const tempCamDir = useMemo(() => new THREE.Vector3(), []);
  const tempCardAnchor = useMemo(() => new THREE.Vector3(), []);
  const tempCardQuat = useMemo(() => new THREE.Quaternion(), []);
  const tempLocalTop = useMemo(() => new THREE.Vector3(0, 0.77, 0), []);
  const tempDummy = useMemo(() => new THREE.Object3D(), []);
  const simTimeRef = useRef(0);

  // Sync seasonal state refs cleanly
  const seasonRef = useRef<PassSeasonMode>(seasonMode);
  seasonRef.current = seasonMode;
  const crackRef = useRef<number>(crackLevel);
  crackRef.current = crackLevel;
  const reducedRef = useRef<boolean>(reducedMotion);
  reducedRef.current = reducedMotion;

  // Card canvas textures (re-created only on mount / theme toggle)
  const cardTextures = useMemo(() => {
    return createIdPassCreditCardTextures(themeMode, () => {
      wakeUntilRef.current = Math.max(wakeUntilRef.current, performance.now() + 300);
      invalidate();
    });
  }, [themeMode, invalidate, wakeUntilRef]);

  useEffect(() => {
    return () => cardTextures.dispose();
  }, [cardTextures]);

  // Chamfered rounded titanium credit-card body + UV-normalized rounded face geometry (1.586:1)
  const { cardBodyGeometry, cardFaceGeometry } = useMemo(() => {
    const w = 2.38;
    const h = 1.50;
    const bodyShape = createRoundedCardShape(w, h, 0.14);
    const bodyGeom = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.038,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 4,
      curveSegments: 16,
    });
    bodyGeom.center();

    const fw = 2.32;
    const fh = 1.44;
    const faceShape = createRoundedCardShape(fw, fh, 0.12);
    const faceGeom = new THREE.ShapeGeometry(faceShape, 16);
    const pos = faceGeom.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = (pos.getX(i) + fw / 2) / fw;
      uvs[i * 2 + 1] = (pos.getY(i) + fh / 2) / fh;
    }
    faceGeom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

    return { cardBodyGeometry: bodyGeom, cardFaceGeometry: faceGeom };
  }, []);

  useEffect(() => {
    return () => {
      cardBodyGeometry.dispose();
      cardFaceGeometry.dispose();
    };
  }, [cardBodyGeometry, cardFaceGeometry]);

  // Procedural pre-allocated lanyard ribbon BufferGeometry (30 samples, 2 vertices per sample)
  const ribbonSegments = 30;
  const ribbonGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array((ribbonSegments + 1) * 2 * 3);
    const indices: number[] = [];
    for (let i = 0; i < ribbonSegments; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setIndex(indices);
    return geom;
  }, []);

  useEffect(() => {
    return () => ribbonGeometry.dispose();
  }, [ribbonGeometry]);

  const ribbonCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        Array.from({ length: 6 }, () => new THREE.Vector3()),
        false,
        'catmullrom',
        0.45
      ),
    []
  );

  // Shader materials for underwater backdrop caustics & surface ice frost
  const causticMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CAUSTIC_VERTEX,
        fragmentShader: CAUSTIC_FRAGMENT,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uFrost: { value: 0 },
          uCracks: { value: 0 },
          uIsDark: { value: 1 },
        },
      }),
    []
  );

  const iceOverlayMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CAUSTIC_VERTEX,
        fragmentShader: ICE_OVERLAY_FRAGMENT,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uFrost: { value: 0 },
          uCracks: { value: 0 },
        },
      }),
    []
  );

  useEffect(() => {
    causticMat.uniforms.uIsDark.value = themeMode === 'dark' ? 1.0 : 0.0;
    invalidate();
  }, [themeMode, causticMat, invalidate]);

  useEffect(() => {
    wakeUntilRef.current = performance.now() + 1800;
    invalidate();
  }, [seasonMode, crackLevel, wakeUntilRef, invalidate]);

  useEffect(() => {
    return () => {
      causticMat.dispose();
      iceOverlayMat.dispose();
    };
  }, [causticMat, iceOverlayMat]);

  // Instanced underwater bubbles & swimming fish data
  const bubbleMeshRef = useRef<THREE.InstancedMesh>(null);
  const bubbleSeeds = useMemo(
    () =>
      Array.from({ length: 24 }, (_, idx) => ({
        x: ((idx * 37) % 100) / 100 * 3.8 - 1.9,
        y: ((idx * 53) % 100) / 100 * 4.4 - 2.2,
        z: -0.75 + (((idx * 19) % 100) / 100) * 1.15,
        speed: 0.28 + ((idx * 13) % 10) * 0.03,
        size: 0.024 + ((idx * 7) % 5) * 0.008,
        phase: idx * 0.85,
      })),
    []
  );

  const fishMeshRef = useRef<THREE.InstancedMesh>(null);
  const fishSeeds = useMemo(
    () =>
      Array.from({ length: 5 }, (_, idx) => ({
        radiusX: 1.35 + idx * 0.22,
        baseY: -1.1 + idx * 0.55,
        z: -0.65 - (idx % 2) * 0.32,
        speed: (0.28 + idx * 0.06) * (idx % 2 === 0 ? 1 : -1),
        phase: idx * 1.3,
        scale: 0.08 + (idx % 3) * 0.018,
      })),
    []
  );

  // Register imperative controls (Shake, Keyboard nudge, Reset pose)
  useEffect(() => {
    simHandleRef.current = {
      applyImpulse: (impulse, wakeMs = 3200) => {
        impulseQueueRef.current.x += impulse.x;
        impulseQueueRef.current.y += impulse.y;
        impulseQueueRef.current.z += impulse.z;
        activeSimRef.current = true;
        wakeUntilRef.current = Math.max(wakeUntilRef.current, performance.now() + wakeMs);
        invalidate();
      },
      nudge: (dx, dy) => {
        const card = cardRef.current;
        if (!card) return;
        const speedMult = reducedRef.current ? 0.32 : 1.0;
        card.applyImpulse({ x: dx * speedMult, y: dy * speedMult, z: 0.06 }, true);
        activeSimRef.current = true;
        wakeUntilRef.current = Math.max(wakeUntilRef.current, performance.now() + 2600);
        invalidate();
      },
      resetPose: () => {
        const anchorY = ID_PASS_PHYSICS_CONFIG.anchorY;
        segRefs.forEach((r, idx) => {
          const b = r.current;
          if (!b) return;
          b.setTranslation({ x: 0, y: anchorY - (idx + 1) * 0.25, z: 0 }, true);
          b.setLinvel({ x: 0, y: 0, z: 0 }, true);
          b.setAngvel({ x: 0, y: 0, z: 0 }, true);
        });
        const card = cardRef.current;
        if (card) {
          card.setBodyType(rapier.RigidBodyType.Dynamic, true);
          card.setTranslation({ x: 0, y: ID_PASS_PHYSICS_CONFIG.cardInitialY, z: 0 }, true);
          card.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
          card.setLinvel({ x: 0, y: 0, z: 0 }, true);
          card.setAngvel({ x: 0, y: 0, z: 0 }, true);
        }
        dragStateRef.current.isDragging = false;
        wakeUntilRef.current = performance.now() + 1200;
        invalidate();
      },
    };
    return () => {
      simHandleRef.current = null;
    };
  }, [simHandleRef, segRefs, rapier, activeSimRef, wakeUntilRef, invalidate]);

  // WebGL context loss / restoration handling
  useEffect(() => {
    const dom = gl.domElement;
    dom.style.touchAction = 'pan-y';

    const onContextLost = (event: Event) => {
      event.preventDefault();
      onWebGLFailure();
    };
    const onContextRestored = () => {
      wakeUntilRef.current = performance.now() + 1500;
      invalidate();
    };

    dom.addEventListener('webglcontextlost', onContextLost);
    dom.addEventListener('webglcontextrestored', onContextRestored);
    return () => {
      dom.removeEventListener('webglcontextlost', onContextLost);
      dom.removeEventListener('webglcontextrestored', onContextRestored);
    };
  }, [gl, onWebGLFailure, wakeUntilRef, invalidate]);

  // Pointer-capture kinematic drag listeners with full cleanup
  useEffect(() => {
    const dom = gl.domElement;

    const finishDrag = () => {
      const ds = dragStateRef.current;
      if (!ds.isDragging) return;
      const pid = ds.pointerId;
      ds.isDragging = false;
      ds.pointerId = null;
      dom.style.touchAction = 'pan-y';

      if (pid !== null && dom.hasPointerCapture?.(pid)) {
        try {
          dom.releasePointerCapture(pid);
        } catch {
          // Ignore if already released
        }
      }

      const card = cardRef.current;
      if (card) {
        card.setBodyType(rapier.RigidBodyType.Dynamic, true);
        const speed = ds.releaseVel.length();
        if (speed > 4.8) {
          ds.releaseVel.multiplyScalar(4.8 / speed);
        }
        card.setLinvel(
          {
            x: ds.releaseVel.x,
            y: ds.releaseVel.y,
            z: ds.releaseVel.z,
          },
          true
        );
      }

      if (ds.movedPx < 7) {
        onTapPass();
      }
      activeSimRef.current = true;
      wakeUntilRef.current = performance.now() + 3600;
      invalidate();
    };

    const onPointerMove = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds.isDragging || e.pointerId !== ds.pointerId) return;

      ds.movedPx = Math.max(
        ds.movedPx,
        Math.hypot(e.clientX - ds.startClientX, e.clientY - ds.startClientY)
      );

      const rect = dom.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      tempNdc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      tempRaycaster.setFromCamera(tempNdc, camera);
      if (tempRaycaster.ray.intersectPlane(ds.dragPlane, tempHit)) {
        const nextX = THREE.MathUtils.clamp(tempHit.x - ds.grabOffset.x, -1.65, 1.65);
        const nextY = THREE.MathUtils.clamp(tempHit.y - ds.grabOffset.y, -1.05, 1.38);
        const nextZ = THREE.MathUtils.clamp(tempHit.z - ds.grabOffset.z, -0.45, 0.55);

        const now = performance.now();
        const dt = Math.max(0.008, (now - ds.lastMoveTs) / 1000);
        ds.prevWorld.copy(ds.targetWorld);
        ds.targetWorld.set(nextX, nextY, nextZ);

        const instVx = (ds.targetWorld.x - ds.prevWorld.x) / dt;
        const instVy = (ds.targetWorld.y - ds.prevWorld.y) / dt;
        const instVz = (ds.targetWorld.z - ds.prevWorld.z) / dt;
        ds.releaseVel.set(
          ds.releaseVel.x * 0.55 + instVx * 0.45,
          ds.releaseVel.y * 0.55 + instVy * 0.45,
          ds.releaseVel.z * 0.55 + instVz * 0.45
        );
        ds.lastMoveTs = now;
        invalidate();
      }
    };

    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', finishDrag);
    dom.addEventListener('pointercancel', finishDrag);
    dom.addEventListener('lostpointercapture', finishDrag);

    return () => {
      finishDrag();
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', finishDrag);
      dom.removeEventListener('pointercancel', finishDrag);
      dom.removeEventListener('lostpointercapture', finishDrag);
    };
  }, [gl, camera, rapier, tempHit, tempNdc, tempRaycaster, onTapPass, activeSimRef, wakeUntilRef, invalidate]);

  const handleCardPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const card = cardRef.current;
    if (!card) return;

    const ds = dragStateRef.current;
    const tr = card.translation();
    ds.isDragging = true;
    ds.pointerId = e.pointerId;
    ds.startClientX = e.clientX;
    ds.startClientY = e.clientY;
    ds.movedPx = 0;
    ds.lastMoveTs = performance.now();
    ds.grabOffset.set(e.point.x - tr.x, e.point.y - tr.y, e.point.z - tr.z);
    ds.targetWorld.set(tr.x, tr.y, tr.z);
    ds.prevWorld.set(tr.x, tr.y, tr.z);
    ds.releaseVel.set(0, 0, 0);

    camera.getWorldDirection(tempCamDir);
    ds.dragPlane.setFromNormalAndCoplanarPoint(tempCamDir.negate(), e.point);

    gl.domElement.style.touchAction = 'none';
    try {
      gl.domElement.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without pointer capture
    }

    card.setBodyType(rapier.RigidBodyType.KinematicPositionBased, true);
    activeSimRef.current = true;
    wakeUntilRef.current = performance.now() + 4000;
    invalidate();
  };

  useFrame((_, rawDelta) => {
    if (!isVisible || isHidden) return;

    // Clamp delta so background tab resume never causes physics jumps
    const dt = Math.min(rawDelta, 0.05);
    const isFrozen = seasonRef.current === 'frozen';
    const reduced = reducedRef.current;

    if (!reduced) {
      simTimeRef.current += isFrozen ? dt * 0.15 : dt;
    }

    // Update shaders smoothly
    const targetFrost = isFrozen ? 1.0 : 0.0;
    const targetCracks = isFrozen
      ? crackRef.current / ID_PASS_PHYSICS_CONFIG.maxCrackLevel
      : 0.0;
    causticMat.uniforms.uTime.value = simTimeRef.current;
    causticMat.uniforms.uFrost.value = THREE.MathUtils.lerp(
      causticMat.uniforms.uFrost.value,
      targetFrost,
      Math.min(1, dt * 5.0)
    );
    causticMat.uniforms.uCracks.value = targetCracks;

    iceOverlayMat.uniforms.uTime.value = simTimeRef.current;
    iceOverlayMat.uniforms.uFrost.value = causticMat.uniforms.uFrost.value;
    iceOverlayMat.uniforms.uCracks.value = THREE.MathUtils.lerp(
      iceOverlayMat.uniforms.uCracks.value,
      targetCracks,
      Math.min(1, dt * 8.0)
    );

    const card = cardRef.current;
    if (card) {
      const ds = dragStateRef.current;
      if (ds.isDragging) {
        card.setNextKinematicTranslation({
          x: ds.targetWorld.x,
          y: ds.targetWorld.y,
          z: ds.targetWorld.z,
        });
      } else {
        // Apply queued external impulses (Shake button, desktop window shake, DeviceMotion)
        const q = impulseQueueRef.current;
        if (Math.abs(q.x) > 0.001 || Math.abs(q.y) > 0.001 || Math.abs(q.z) > 0.001) {
          const scale = isFrozen ? 0.22 : 1.0;
          card.applyImpulse(
            { x: q.x * scale, y: q.y * scale, z: q.z * scale },
            true
          );
          card.applyTorqueImpulse(
            { x: q.y * 0.14 * scale, y: -q.x * 0.28 * scale, z: q.x * 0.1 * scale },
            true
          );
          q.x = 0;
          q.y = 0;
          q.z = 0;
        }

        const vel = card.linvel();
        const ang = card.angvel();
        const rot = card.rotation();

        if (isFrozen) {
          // Seasonal freeze damps fluid velocity toward calm stillness
          const decay = Math.pow(0.06, dt);
          card.setLinvel({ x: vel.x * decay, y: vel.y * decay, z: vel.z * decay }, false);
          card.setAngvel({ x: ang.x * decay, y: ang.y * decay, z: ang.z * decay }, false);
        } else {
          // Approximate upward buoyancy (fraction of gravity) + fluid drag + gentle righting torque
          const mass = Math.max(0.5, card.mass());
          const swayX = reduced ? 0 : Math.sin(simTimeRef.current * 0.9) * 0.28;
          const swayZ = reduced ? 0 : Math.cos(simTimeRef.current * 0.7) * 0.14;
          card.applyImpulse(
            {
              x: (swayX - vel.x * (0.85 + Math.abs(vel.x) * 0.35)) * mass * dt,
              y: (3.2 - vel.y * (0.95 + Math.abs(vel.y) * 0.35)) * mass * dt,
              z: (swayZ - vel.z * (0.95 + Math.abs(vel.z) * 0.35)) * mass * dt,
            },
            !reduced
          );

          // Gentle righting torque so pass stays front-readable underwater
          card.applyTorqueImpulse(
            {
              x: (-rot.x * 1.35 - ang.x * 0.55) * dt,
              y: (-rot.y * 0.45 - ang.y * 0.45) * dt,
              z: (-rot.z * 1.15 - ang.z * 0.55) * dt,
            },
            !reduced
          );
        }

        // Strict velocity clamp for simulation stability
        const updatedVel = card.linvel();
        const spd = Math.hypot(updatedVel.x, updatedVel.y, updatedVel.z);
        if (spd > ID_PASS_PHYSICS_CONFIG.maxLinearSpeed) {
          const k = ID_PASS_PHYSICS_CONFIG.maxLinearSpeed / spd;
          card.setLinvel({ x: updatedVel.x * k, y: updatedVel.y * k, z: updatedVel.z * k }, false);
        }
        const updatedAng = card.angvel();
        const aSpd = Math.hypot(updatedAng.x, updatedAng.y, updatedAng.z);
        if (aSpd > ID_PASS_PHYSICS_CONFIG.maxAngularSpeed) {
          const k = ID_PASS_PHYSICS_CONFIG.maxAngularSpeed / aSpd;
          card.setAngvel({ x: updatedAng.x * k, y: updatedAng.y * k, z: updatedAng.z * k }, false);
        }

        activeSimRef.current =
          spd > 0.035 || aSpd > 0.035 || Math.abs(causticMat.uniforms.uFrost.value - targetFrost) > 0.02;
      }

      // Rebuild lanyard ribbon vertices in-place from anchor -> segments -> card clip
      const anchor = anchorRef.current;
      if (anchor) {
        const aPos = anchor.translation();
        ribbonCurve.points[0].set(aPos.x, aPos.y, aPos.z);
        for (let i = 0; i < segRefs.length; i++) {
          const s = segRefs[i].current;
          if (s) {
            const p = s.translation();
            ribbonCurve.points[i + 1].set(p.x, p.y, p.z);
          }
        }
        const cPos = card.translation();
        const cRot = card.rotation();
        tempCardQuat.set(cRot.x, cRot.y, cRot.z, cRot.w);
        tempCardAnchor.copy(tempLocalTop).applyQuaternion(tempCardQuat).add(cPos);
        ribbonCurve.points[5].copy(tempCardAnchor);

        const posAttr = ribbonGeometry.getAttribute('position') as THREE.BufferAttribute;
        const halfWidth = 0.068;
        for (let i = 0; i <= ribbonSegments; i++) {
          const pt = ribbonCurve.getPoint(i / ribbonSegments, tempHit);
          posAttr.setXYZ(i * 2, pt.x - halfWidth, pt.y, pt.z);
          posAttr.setXYZ(i * 2 + 1, pt.x + halfWidth, pt.y, pt.z);
        }
        posAttr.needsUpdate = true;
      }
    }

    // Update instanced underwater bubbles & fish
    if (bubbleMeshRef.current) {
      const bubbleSpeedScale = isFrozen || reduced ? 0 : 1;
      for (let i = 0; i < bubbleSeeds.length; i++) {
        const b = bubbleSeeds[i];
        const rawY = ((b.y + 2.2 + simTimeRef.current * b.speed * bubbleSpeedScale) % 4.4) - 2.2;
        const driftX = b.x + Math.sin(simTimeRef.current * 1.4 + b.phase) * 0.08 * (1 - causticMat.uniforms.uFrost.value);
        tempDummy.position.set(driftX, rawY, b.z);
        const s = b.size * (isFrozen ? 0.85 : 1);
        tempDummy.scale.set(s, s, s);
        tempDummy.rotation.set(0, 0, 0);
        tempDummy.updateMatrix();
        bubbleMeshRef.current.setMatrixAt(i, tempDummy.matrix);
      }
      bubbleMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (fishMeshRef.current) {
      const swimT = reduced ? 0.4 : simTimeRef.current;
      for (let i = 0; i < fishSeeds.length; i++) {
        const f = fishSeeds[i];
        const ang = swimT * f.speed + f.phase;
        const fx = Math.cos(ang) * f.radiusX;
        const fy = f.baseY + Math.sin(ang * 2.0) * 0.16;
        const heading = -Math.sin(ang) * f.speed >= 0 ? 0 : Math.PI;
        tempDummy.position.set(fx, fy, f.z);
        tempDummy.rotation.set(0, heading, Math.cos(ang * 2.0) * 0.12);
        tempDummy.scale.set(f.scale * 2.1, f.scale * 0.85, f.scale * 0.55);
        tempDummy.updateMatrix();
        fishMeshRef.current.setMatrixAt(i, tempDummy.matrix);
      }
      fishMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const isDark = themeMode === 'dark';

  return (
    <>
      <ambientLight intensity={isDark ? 0.95 : 1.15} />
      <directionalLight position={[2.8, 4.2, 4.5]} intensity={1.35} color="#d8f7ff" />
      <pointLight position={[-2.2, -1.2, 2.5]} intensity={0.8} color="#38bdf8" />

      {/* Underwater Backdrop Caustic & Seasonal Rim Frost Quad */}
      <mesh position={[0, 0.1, -1.35]} material={causticMat} raycast={() => null}>
        <planeGeometry args={[7.2, 5.6]} />
      </mesh>

      {/* Instanced Rising Bubbles */}
      <instancedMesh ref={bubbleMeshRef} args={[undefined, undefined, bubbleSeeds.length]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial
          color="#b8f3ff"
          transparent
          opacity={0.45}
          roughness={0.12}
          metalness={0.1}
        />
      </instancedMesh>

      {/* Instanced Lightweight Geometric Fish */}
      <instancedMesh ref={fishMeshRef} args={[undefined, undefined, fishSeeds.length]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={isDark ? '#5eead4' : '#0d9488'}
          transparent
          opacity={0.65}
          roughness={0.35}
        />
      </instancedMesh>

      {/* Smooth Curve Lanyard Ribbon */}
      <mesh geometry={ribbonGeometry} frustumCulled={false}>
        <meshStandardMaterial
          color={seasonMode === 'frozen' ? '#93c5fd' : '#0d9488'}
          roughness={0.42}
          metalness={0.22}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Top Tank Mount Plate */}
      <mesh position={[0, ID_PASS_PHYSICS_CONFIG.anchorY, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.08, 16]} />
        <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Fixed-Timestep Rapier Bodies inside parent Physics context */}
      <RigidBody ref={anchorRef} type="fixed" position={[0, ID_PASS_PHYSICS_CONFIG.anchorY, 0]}>
        <BallCollider args={[0.04]} />
      </RigidBody>

      {segRefs.map((refObj, idx) => (
        <RigidBody
          key={idx}
          ref={refObj}
          type="dynamic"
          position={[0, ID_PASS_PHYSICS_CONFIG.anchorY - (idx + 1) * 0.25, 0]}
          linearDamping={1.9}
          angularDamping={2.0}
          colliders={false}
        >
          <BallCollider args={[0.04]} mass={0.18} />
        </RigidBody>
      ))}

      <RigidBody
        ref={cardRef}
        type="dynamic"
        colliders={false}
        position={[0, ID_PASS_PHYSICS_CONFIG.cardInitialY, 0]}
        linearDamping={1.45}
        angularDamping={1.9}
      >
        <CuboidCollider args={[1.19, 0.75, 0.045]} mass={1.15} restitution={0.12} />

        {/* Horizontal Credit-Card Titanium Body with Interactive Drag */}
        <group onPointerDown={handleCardPointerDown}>
          {/* Top metal swivel clip */}
          <mesh position={[0, 0.79, 0]}>
            <boxGeometry args={[0.28, 0.11, 0.08]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.22} />
          </mesh>

          {/* Rounded-Edge Extruded Titanium Credit Card Slab */}
          <mesh geometry={cardBodyGeometry}>
            <meshStandardMaterial
              color={isDark ? '#1e242c' : '#d6d2c7'}
              metalness={0.76}
              roughness={0.24}
            />
          </mesh>

          {/* Crisp Rounded Front Credit Card Face */}
          <mesh position={[0, 0, 0.032]} geometry={cardFaceGeometry}>
            <meshStandardMaterial
              map={cardTextures.frontTexture}
              roughness={0.28}
              metalness={0.18}
            />
          </mesh>

          {/* Crisp Rounded Rear Credit Card Face (magnetic stripe & seal) */}
          <mesh position={[0, 0, -0.032]} rotation={[0, Math.PI, 0]} geometry={cardFaceGeometry}>
            <meshStandardMaterial
              map={cardTextures.backTexture}
              roughness={0.34}
              metalness={0.22}
            />
          </mesh>
        </group>
      </RigidBody>

      {/* Surface Refraction & Seasonal Ice Crack Mask */}
      <mesh position={[0, 0.1, 0.72]} material={iceOverlayMat} renderOrder={2} raycast={() => null}>
        <planeGeometry args={[5.8, 4.4]} />
      </mesh>
    </>
  );
}

export default function IdPassCanvas({
  themeMode,
  seasonMode,
  crackLevel,
  isVisible,
  isHidden,
  reducedMotion,
  simHandleRef,
  onTapPass,
  onWebGLFailure,
}: IdPassCanvasProps) {
  const [dpr, setDpr] = useState(1.35);
  const activeSimRef = useRef(true);
  const wakeUntilRef = useRef(0);

  return (
    <Canvas
      aria-hidden="true"
      dpr={dpr}
      shadows={false}
      frameloop="demand"
      camera={{ position: [0, 0.2, 5.2], fov: 38 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        if (!gl) {
          onWebGLFailure();
        }
      }}
      style={{ width: '100%', height: '100%' }}
      className="h-full w-full block"
    >
      <PerformanceMonitor
        ms={250}
        iterations={6}
        flipflops={2}
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(1.45)}
      />

      <DemandLoopDriver
        activeRef={activeSimRef}
        wakeUntilRef={wakeUntilRef}
        isVisible={isVisible}
        isHidden={isHidden}
        reducedMotion={reducedMotion}
        seasonMode={seasonMode}
      />

      <Suspense fallback={null}>
        <Physics
          gravity={[0, -9.81, 0]}
          timeStep={ID_PASS_PHYSICS_CONFIG.fixedTimeStep}
          maxCcdSubsteps={ID_PASS_PHYSICS_CONFIG.maxCcdSubsteps}
          updateLoop="follow"
          paused={!isVisible || isHidden}
        >
          <UnderwaterTankContent
            themeMode={themeMode}
            seasonMode={seasonMode}
            crackLevel={crackLevel}
            reducedMotion={reducedMotion}
            isVisible={isVisible}
            isHidden={isHidden}
            simHandleRef={simHandleRef}
            activeSimRef={activeSimRef}
            wakeUntilRef={wakeUntilRef}
            onTapPass={onTapPass}
            onWebGLFailure={onWebGLFailure}
          />
        </Physics>
      </Suspense>
    </Canvas>
  );
}
