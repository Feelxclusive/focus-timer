import type { AimTarget, GameConfig, GameEngine, GameEvent, MatchPlayer, PlayerSummary } from "@/core/types";
import { dartValue } from "@/core/types";

/**
 * Official JDC Challenge routine:
 *  Part 1 – Shanghai rounds on 10–15, 3 darts per number (only the target
 *           scores, S/D/T at face value, Shanghai = +100 bonus)
 *  Part 2 – one dart at every double 1–20, then one at bull:
 *           each double = 50 points, bullseye = 50 + 50 bonus
 *  Part 3 – Shanghai rounds on 15–20
 * Total score maps onto the official JDC colour grades.
 */
export const SHANGHAI_BONUS = 100;
export const DOUBLE_POINTS = 50;
export const BULLSEYE_POINTS = 100;

export const JDC_GRADES = [
  { min: 850, name: "Schwarz", color: "#111827" },
  { min: 700, name: "Rot", color: "#dc2626" },
  { min: 600, name: "Blau", color: "#2563eb" },
  { min: 450, name: "Grün", color: "#16a34a" },
  { min: 300, name: "Gelb", color: "#eab308" },
  { min: 150, name: "Lila", color: "#9333ea" },
  { min: 0, name: "Weiß", color: "#e5e7eb" },
] as const;

export function jdcGrade(score: number) {
  return JDC_GRADES.find((g) => score >= g.min) ?? JDC_GRADES[JDC_GRADES.length - 1];
}

export interface JdcVisit {
  part: 1 | 2 | 3;
  targetSeg: number; // 25 = bull finale
  darts: number;
  kind: "shanghai" | "double" | "bull";
}

export const JDC_PLAN: JdcVisit[] = [
  ...[10, 11, 12, 13, 14, 15].map((n): JdcVisit => ({ part: 1, targetSeg: n, darts: 3, kind: "shanghai" })),
  ...Array.from({ length: 20 }, (_, i): JdcVisit => ({ part: 2, targetSeg: i + 1, darts: 1, kind: "double" })),
  { part: 2, targetSeg: 25, darts: 1, kind: "bull" },
  ...[15, 16, 17, 18, 19, 20].map((n): JdcVisit => ({ part: 3, targetSeg: n, darts: 3, kind: "shanghai" })),
];

export interface JdcPlayerState {
  visitIdx: number;
  dartInVisit: number;
  score: number;
  partScores: [number, number, number];
  shanghais: number;
  doublesHit: number;
  visitPoints: number;
  visitFlags: { s: boolean; d: boolean; t: boolean };
  dartsThrown: number;
}

export interface JdcState {
  players: JdcPlayerState[];
  current: number;
  finished: boolean;
  winner: number | null;
  lastEvent: GameEvent;
}

export function createJdcEngine(_config: GameConfig): GameEngine<JdcState> {
  function done(p: JdcPlayerState): boolean {
    return p.visitIdx >= JDC_PLAN.length;
  }

  return {
    initialState(players: MatchPlayer[]): JdcState {
      return {
        players: players.map(() => ({
          visitIdx: 0,
          dartInVisit: 0,
          score: 0,
          partScores: [0, 0, 0],
          shanghais: 0,
          doublesHit: 0,
          visitPoints: 0,
          visitFlags: { s: false, d: false, t: false },
          dartsThrown: 0,
        })),
        current: 0,
        finished: false,
        winner: null,
        lastEvent: { seq: 0, kind: "score" },
      };
    },

    applyDart(prev, dart): JdcState {
      if (prev.finished) return prev;
      const state: JdcState = structuredClone(prev);
      const p = state.players[state.current];
      const seq = state.lastEvent.seq + 1;
      state.lastEvent = { seq, kind: "score" };
      const visit = JDC_PLAN[p.visitIdx];
      p.dartsThrown++;
      p.dartInVisit++;

      if (visit.kind === "shanghai") {
        if (!dart.miss && dart.seg === visit.targetSeg) {
          p.visitPoints += dartValue(dart);
          if (dart.mult === 1) p.visitFlags.s = true;
          else if (dart.mult === 2) p.visitFlags.d = true;
          else p.visitFlags.t = true;
        }
      } else if (visit.kind === "double") {
        if (!dart.miss && dart.seg === visit.targetSeg && dart.mult === 2) {
          p.visitPoints += DOUBLE_POINTS;
          p.doublesHit++;
          state.lastEvent = { seq, kind: "big", text: "+50" };
        }
      } else if (visit.kind === "bull") {
        if (!dart.miss && dart.seg === 25 && dart.mult === 2) {
          p.visitPoints += BULLSEYE_POINTS;
          p.doublesHit++;
          state.lastEvent = { seq, kind: "big", text: "Bullseye! +100" };
        }
      }

      if (p.dartInVisit >= visit.darts) {
        if (visit.kind === "shanghai" && p.visitFlags.s && p.visitFlags.d && p.visitFlags.t) {
          p.visitPoints += SHANGHAI_BONUS;
          p.shanghais++;
          state.lastEvent = { seq, kind: "big", text: `SHANGHAI! +${SHANGHAI_BONUS}` };
        }
        p.score += p.visitPoints;
        p.partScores[visit.part - 1] += p.visitPoints;
        p.visitPoints = 0;
        p.visitFlags = { s: false, d: false, t: false };
        p.dartInVisit = 0;
        p.visitIdx++;

        // Rotate to the next player who still has visits left.
        for (let step = 1; step <= state.players.length; step++) {
          const j = (state.current + step) % state.players.length;
          if (!done(state.players[j])) {
            state.current = j;
            break;
          }
        }
        if (state.players.every(done)) {
          state.finished = true;
          let best = -1;
          let idx: number | null = null;
          for (let i = 0; i < state.players.length; i++) {
            if (state.players[i].score > best) {
              best = state.players[i].score;
              idx = i;
            } else if (state.players[i].score === best) {
              idx = null;
            }
          }
          state.winner = state.players.length === 1 ? 0 : idx;
          state.lastEvent = { seq, kind: "win", text: `${jdcGrade(state.players[state.winner ?? 0].score).name}!` };
        }
      }
      return state;
    },

    isFinished: (s) => s.finished,
    winnerIndex: (s) => s.winner,
    currentPlayerIndex: (s) => s.current,

    botTarget(s): AimTarget {
      const p = s.players[s.current];
      const visit = JDC_PLAN[Math.min(p.visitIdx, JDC_PLAN.length - 1)];
      if (visit.kind === "bull") return { seg: 25, ring: "bullseye" };
      if (visit.kind === "double") return { seg: visit.targetSeg, ring: "double" };
      return { seg: visit.targetSeg, ring: "treble" };
    },

    summaries(s, players): PlayerSummary[] {
      return players.map((mp, i) => {
        const p = s.players[i];
        const grade = jdcGrade(p.score);
        return {
          player: mp,
          metric: p.score,
          lines: [
            { label: "Gesamt", value: String(p.score) },
            { label: "JDC-Grad", value: grade.name },
            { label: "Teil 1 (Shanghai 10–15)", value: String(p.partScores[0]) },
            { label: "Teil 2 (Doubles + Bull)", value: String(p.partScores[1]) },
            { label: "Teil 3 (Shanghai 15–20)", value: String(p.partScores[2]) },
            { label: "Shanghais", value: String(p.shanghais) },
            { label: "Doubles getroffen", value: `${p.doublesHit}/21` },
          ],
        };
      });
    },
  };
}
