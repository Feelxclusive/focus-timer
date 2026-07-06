import { aimPoint, pointToDart } from "@/core/board";
import type { AimTarget, Dart } from "@/core/types";
import { getBotLevel, type BotLevel } from "./bot.config";

/**
 * Standalone throw simulator, reusable by every game mode: the bot aims at a
 * board point and the landing position scatters with a 2D Gaussian whose
 * width comes from the difficulty config. No mode-specific logic in here —
 * modes decide WHERE to aim (via their engine's botTarget), this decides
 * where the dart actually LANDS.
 */

/** Box–Muller standard normal. */
function gaussian(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function simulateThrow(target: AimTarget, level: BotLevel): Dart {
  let effective = target;
  if (level.safeScoring && target.ring === "treble") {
    effective = { seg: target.seg, ring: "single" };
  }
  const aim = aimPoint(effective);
  const finishing = target.ring === "double" || target.ring === "bullseye";
  const sigma = level.sigmaMm * (finishing ? level.doubleSigmaFactor : 1);
  const x = aim.x + gaussian() * sigma;
  const y = aim.y + gaussian() * sigma;
  return pointToDart(x, y);
}

export function simulateThrowByLevelId(target: AimTarget, levelId: string): Dart {
  return simulateThrow(target, getBotLevel(levelId));
}
