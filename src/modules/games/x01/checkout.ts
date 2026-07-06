import type { AimTarget } from "@/core/types";

export type OutMode = "single" | "double" | "master";

/**
 * Checkout planning shared by the bot's aiming strategy and the on-screen
 * finish suggestion for human players. Works for any out mode; routes are
 * found by preference-ordered search instead of a hardcoded 2–170 table so
 * odd scores and master/single out fall out of the same logic.
 */

interface Candidate {
  value: number;
  target: AimTarget;
  label: string;
  kind: "single" | "double" | "treble" | "bull" | "bullseye";
}

const CANDIDATES: Candidate[] = [];
for (let s = 20; s >= 1; s--) CANDIDATES.push({ value: s, target: { seg: s, ring: "single" }, label: `${s}`, kind: "single" });
for (let s = 20; s >= 1; s--) CANDIDATES.push({ value: 2 * s, target: { seg: s, ring: "double" }, label: `D${s}`, kind: "double" });
for (let s = 20; s >= 1; s--) CANDIDATES.push({ value: 3 * s, target: { seg: s, ring: "treble" }, label: `T${s}`, kind: "treble" });
CANDIDATES.push({ value: 25, target: { seg: 25, ring: "bull" }, label: "25", kind: "bull" });
CANDIDATES.push({ value: 50, target: { seg: 25, ring: "bullseye" }, label: "Bull", kind: "bullseye" });

function isFinisher(c: Candidate, outMode: OutMode): boolean {
  if (outMode === "single") return true;
  if (outMode === "double") return c.kind === "double" || c.kind === "bullseye";
  return c.kind === "double" || c.kind === "treble" || c.kind === "bullseye";
}

/** Doubles players actually like to leave, best first. */
const PREFERRED_LEAVES = [32, 40, 36, 24, 16, 20, 8, 12, 4, 28, 2, 6, 10, 14, 18, 22, 26, 30, 34, 38, 50];

const finishMemo = new Map<string, boolean>();

export function canFinish(score: number, darts: number, outMode: OutMode): boolean {
  if (score <= 0 || darts <= 0) return false;
  if (outMode !== "single" && score === 1) return false;
  const key = `${score}|${darts}|${outMode}`;
  const hit = finishMemo.get(key);
  if (hit !== undefined) return hit;
  let ok = false;
  for (const c of CANDIDATES) {
    if (c.value === score && isFinisher(c, outMode)) {
      ok = true;
      break;
    }
  }
  if (!ok && darts > 1) {
    for (const c of CANDIDATES) {
      const rest = score - c.value;
      if (rest > 0 && (outMode === "single" || rest !== 1) && canFinish(rest, darts - 1, outMode)) {
        ok = true;
        break;
      }
    }
  }
  finishMemo.set(key, ok);
  return ok;
}

/** The dart to throw right now to finish the leg immediately, if one exists. */
function directFinish(score: number, outMode: OutMode): Candidate | null {
  // Preference: the "natural" finisher — bullseye for 50, double for even ≤40,
  // then treble/single where the out mode allows it.
  if (score === 50) return CANDIDATES.find((c) => c.kind === "bullseye")!;
  if (score % 2 === 0 && score <= 40) return CANDIDATES.find((c) => c.kind === "double" && c.value === score)!;
  if (outMode === "single" || outMode === "master") {
    if (score % 3 === 0 && score <= 60) return CANDIDATES.find((c) => c.kind === "treble" && c.value === score)!;
  }
  if (outMode === "single") {
    if (score <= 20) return CANDIDATES.find((c) => c.kind === "single" && c.value === score)!;
    if (score === 25) return CANDIDATES.find((c) => c.kind === "bull")!;
  }
  return null;
}

/** Setup-dart preference: big trebles for scoring power, then bull, then singles, then doubles. */
const SETUP_ORDER: Candidate[] = [
  ...[20, 19, 18, 17, 16, 15, 14, 13].map((s) => CANDIDATES.find((c) => c.kind === "treble" && c.target.seg === s)!),
  CANDIDATES.find((c) => c.kind === "bullseye")!,
  CANDIDATES.find((c) => c.kind === "bull")!,
  ...[20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(
    (s) => CANDIDATES.find((c) => c.kind === "single" && c.target.seg === s)!,
  ),
  ...[20, 19, 18, 16].map((s) => CANDIDATES.find((c) => c.kind === "double" && c.target.seg === s)!),
];

/**
 * Best dart to aim at now, given remaining score and darts left in hand.
 * Returns the target plus its label (labels power the UI suggestion).
 */
export function bestAim(score: number, dartsLeft: number, outMode: OutMode): { target: AimTarget; label: string } {
  const t20 = { target: { seg: 20, ring: "treble" as const }, label: "T20" };
  if (score > 170 * Math.min(dartsLeft, 3) || score <= 0) return t20;

  if (canFinish(score, dartsLeft, outMode)) {
    const direct = directFinish(score, outMode);
    if (direct) return { target: direct.target, label: direct.label };
    // Setup dart: prefer one that leaves a favourite double, else any dart
    // keeping the finish alive.
    if (dartsLeft > 1) {
      for (const leave of PREFERRED_LEAVES) {
        const need = score - leave;
        const c = SETUP_ORDER.find((x) => x.value === need);
        if (c && need > 0) return { target: c.target, label: c.label };
      }
      for (const c of SETUP_ORDER) {
        const rest = score - c.value;
        if (rest > 0 && (outMode === "single" || rest !== 1) && canFinish(rest, dartsLeft - 1, outMode)) {
          return { target: c.target, label: c.label };
        }
      }
    }
  }

  // Pure scoring, but avoid busting/blocking when the score is small:
  // aim the single that leaves the best possible double.
  if (score <= 60 && outMode !== "single") {
    for (const leave of PREFERRED_LEAVES) {
      const need = score - leave;
      if (need >= 1 && need <= 20) return { target: { seg: need, ring: "single" }, label: `${need}` };
    }
  }
  if (score < 60 && outMode === "single" && score <= 20) {
    return { target: { seg: score, ring: "single" }, label: `${score}` };
  }
  return t20;
}

/** Human-readable suggested route, e.g. ["T20","T13","D16"], or null if no finish. */
export function finishRoute(score: number, dartsLeft: number, outMode: OutMode): string[] | null {
  if (!canFinish(score, dartsLeft, outMode)) return null;
  const route: string[] = [];
  let s = score;
  let d = dartsLeft;
  while (d > 0 && s > 0) {
    const aim = bestAim(s, d, outMode);
    route.push(aim.label);
    const c = CANDIDATES.find((x) => x.label === aim.label)!;
    s -= c.value;
    d--;
  }
  return s === 0 ? route : null;
}
