import type { AimTarget, Dart, GameEngine, GameEvent, MatchPlayer, PlayerSummary } from "@/core/types";
import { dartValue } from "@/core/types";

/**
 * Shared engine core for "hit the round target or get halved" games
 * (Halve It / High-Low, Bermuda Triangle). A game is a fixed sequence of
 * round targets; every player throws 3 darts per round; scoring darts add
 * points, a blank round halves the total (rounded up).
 */
export interface RoundTarget {
  label: string;
  /** Points a dart scores toward this target (0 = no hit). */
  score(dart: Dart): number;
  aim: AimTarget;
}

export const numberTarget = (n: number): RoundTarget => ({
  label: String(n),
  score: (d) => (!d.miss && d.seg === n ? dartValue(d) : 0),
  aim: { seg: n, ring: "treble" },
});

export const anyDoubleTarget: RoundTarget = {
  label: "Doppel",
  score: (d) => (!d.miss && d.mult === 2 && d.seg !== 25 ? dartValue(d) : d.seg === 25 && d.mult === 2 ? 50 : 0),
  aim: { seg: 20, ring: "double" },
};

export const anyTrebleTarget: RoundTarget = {
  label: "Triple",
  score: (d) => (!d.miss && d.mult === 3 ? dartValue(d) : 0),
  aim: { seg: 20, ring: "treble" },
};

export const bullTarget: RoundTarget = {
  label: "Bull",
  score: (d) => (!d.miss && d.seg === 25 ? dartValue(d) : 0),
  aim: { seg: 25, ring: "bullseye" },
};

export interface TargetRoundsPlayerState {
  points: number;
  dartsThrown: number;
  visit: number;
  visitPoints: number;
  halvedCount: number;
  roundScores: number[];
}

export interface TargetRoundsState {
  round: number;
  players: TargetRoundsPlayerState[];
  current: number;
  finished: boolean;
  winner: number | null;
  lastEvent: GameEvent;
}

export function createTargetRoundsEngine(targets: RoundTarget[]): GameEngine<TargetRoundsState> {
  function bestPlayer(s: TargetRoundsState): number | null {
    let best = -1;
    let idx: number | null = null;
    for (let i = 0; i < s.players.length; i++) {
      if (s.players[i].points > best) {
        best = s.players[i].points;
        idx = i;
      } else if (s.players[i].points === best) {
        idx = null;
      }
    }
    return idx;
  }

  return {
    initialState(players: MatchPlayer[]): TargetRoundsState {
      return {
        round: 0,
        players: players.map(() => ({ points: 0, dartsThrown: 0, visit: 0, visitPoints: 0, halvedCount: 0, roundScores: [] })),
        current: 0,
        finished: false,
        winner: null,
        lastEvent: { seq: 0, kind: "score" },
      };
    },

    applyDart(prev, dart): TargetRoundsState {
      if (prev.finished) return prev;
      const state = structuredClone(prev);
      const p = state.players[state.current];
      const seq = state.lastEvent.seq + 1;
      state.lastEvent = { seq, kind: "score" };
      const target = targets[state.round];
      p.dartsThrown++;
      p.visit++;
      p.visitPoints += target.score(dart);

      if (p.visit >= 3) {
        if (p.visitPoints === 0) {
          p.points = Math.ceil(p.points / 2);
          p.halvedCount++;
          state.lastEvent = { seq, kind: "bust", text: "Halbiert!" };
        } else {
          p.points += p.visitPoints;
          if (p.visitPoints >= 100) state.lastEvent = { seq, kind: "big", text: `${p.visitPoints}!` };
        }
        p.roundScores.push(p.visitPoints);
        p.visit = 0;
        p.visitPoints = 0;
        state.current = (state.current + 1) % state.players.length;
        if (state.current === 0) {
          state.round++;
          if (state.round >= targets.length) {
            state.finished = true;
            state.winner = bestPlayer(state);
            state.lastEvent = { seq, kind: "win", text: "Game Shot!" };
          }
        }
      }
      return state;
    },

    isFinished: (s) => s.finished,
    winnerIndex: (s) => s.winner,
    currentPlayerIndex: (s) => s.current,
    botTarget: (s) => targets[Math.min(s.round, targets.length - 1)].aim,

    summaries(s, players): PlayerSummary[] {
      return players.map((mp, i) => {
        const p = s.players[i];
        return {
          player: mp,
          metric: p.points,
          lines: [
            { label: "Punkte", value: String(p.points) },
            { label: "Halbiert", value: `${p.halvedCount}×` },
            { label: "Beste Runde", value: String(Math.max(0, ...p.roundScores)) },
            { label: "Darts", value: String(p.dartsThrown) },
          ],
        };
      });
    },
  };
}
