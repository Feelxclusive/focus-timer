import type { AimTarget, Dart, Ring } from "./types";
import { MISS } from "./types";

/**
 * Physical dartboard geometry (mm, per WDF/PDC spec), used by the bot engine
 * to simulate real throws: aim at a point, scatter, map the landing point
 * back to a scored segment.
 */
export const BOARD = {
  bullseyeR: 6.35, // inner bull (50)
  bullR: 15.9, // outer bull (25)
  trebleInnerR: 99,
  trebleOuterR: 107,
  doubleInnerR: 162,
  doubleOuterR: 170, // board edge for scoring
} as const;

/** Segment order clockwise starting at the top (20). */
export const SEGMENT_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

const SEG_ANGLE = (2 * Math.PI) / 20;

/** Angle (radians, 0 = up, clockwise) of the center of a segment. */
export function segmentAngle(seg: number): number {
  const idx = SEGMENT_ORDER.indexOf(seg);
  return idx * SEG_ANGLE;
}

/** Radius of the point a thrower should aim at for a given ring. */
function ringAimRadius(ring: Ring): number {
  switch (ring) {
    case "bullseye":
      return 0;
    case "bull":
      return (BOARD.bullseyeR + BOARD.bullR) / 2;
    case "treble":
      return (BOARD.trebleInnerR + BOARD.trebleOuterR) / 2;
    case "double":
      return (BOARD.doubleInnerR + BOARD.doubleOuterR) / 2;
    case "single":
      // Center of the big single bed between bull and treble — the safest single aim.
      return (BOARD.bullR + BOARD.trebleInnerR) / 2;
  }
}

/** Cartesian aim point (mm, y up) for a target. */
export function aimPoint(target: AimTarget): { x: number; y: number } {
  const r = ringAimRadius(target.ring);
  if (r === 0) return { x: 0, y: 0 };
  const a = target.ring === "bull" || target.ring === "bullseye" ? 0 : segmentAngle(target.seg);
  return { x: r * Math.sin(a), y: r * Math.cos(a) };
}

/** Map a landing point (mm) to the dart that scores there. */
export function pointToDart(x: number, y: number): Dart {
  const r = Math.hypot(x, y);
  if (r <= BOARD.bullseyeR) return { seg: 25, mult: 2 };
  if (r <= BOARD.bullR) return { seg: 25, mult: 1 };
  if (r > BOARD.doubleOuterR) return MISS;

  // atan2 with 0 = up, clockwise positive
  let angle = Math.atan2(x, y);
  if (angle < 0) angle += 2 * Math.PI;
  const idx = Math.round(angle / SEG_ANGLE) % 20;
  const seg = SEGMENT_ORDER[idx];

  if (r >= BOARD.trebleInnerR && r <= BOARD.trebleOuterR) return { seg, mult: 3 };
  if (r >= BOARD.doubleInnerR) return { seg, mult: 2 };
  return { seg, mult: 1 };
}
