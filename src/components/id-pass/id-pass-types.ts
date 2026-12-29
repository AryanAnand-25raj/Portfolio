export const ID_PASS_INSPIRATION_URL =
  'https://www.instagram.com/reel/DgsJZzqsIVx/?utm_source=ig_web_copy_link&gwpx=MzRlODBiNWFlZA==&avpt=MzRlODBiNWFlZA==';

export type PassSeasonMode = 'underwater' | 'frozen';

export type MotionPermissionState =
  | 'idle'
  | 'prompting'
  | 'listening'
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'https-required'
  | 'error';

export const ID_PASS_PHYSICS_CONFIG = {
  fixedTimeStep: 1 / 60,
  maxCcdSubsteps: 2,
  anchorY: 2.35,
  ropeSegments: 4,
  ropeSegmentLength: 0.27,
  cardInitialY: 0.42,
  twistSpring: 25,
  twistDamping: 5.8,
  maxLinearSpeed: 6.2,
  maxAngularSpeed: 7.5,
  maxCrackLevel: 4,
} as const;

export interface ImpulseVector {
  x: number;
  y: number;
  z: number;
}

/**
 * Imperative bridge between React controls/sensors and the Rapier simulation.
 * Held in a ref so 60fps simulation updates never cause React re-renders.
 */
export interface IdPassSimHandle {
  flip: () => void;
  applyImpulse: (impulse: ImpulseVector, wakeMs?: number) => void;
  nudge: (dx: number, dy: number) => void;
  resetPose: () => void;
}
