import type { AimTarget, GameConfig, GameEngine, GameEvent, MatchPlayer, PlayerSummary } from "@/core/types";
import { dartValue } from "@/core/types";

export interface ShanghaiPlayerState {
  points: number;
  dartsThrown: number;
  visit: number;
  visitFlags: { s: boolean; d: boolean; t: boolean };
  shanghais: number;
}

export interface ShanghaiState {
  round: number; // index into rounds
  rounds: number[];
  players: ShanghaiPlayerState[];
  current: number;
  finished: boolean;
  winner: number | null;
  lastEvent: GameEvent;
}

export function createShanghaiEngine(config: GameConfig): GameEngine<ShanghaiState> {
  const from = Number(config.from ?? 1);
  const to = Number(config.to ?? 7);

  function maxPoints(s: ShanghaiState): number | null {
    let best = -1;
    let bestIdx: number | null = null;
    for (let i = 0; i < s.players.length; i++) {
      const pts = s.players[i].points;
      if (pts > best) {
        best = pts;
        bestIdx = i;
      } else if (pts === best) {
        bestIdx = null; // tie
      }
    }
    return bestIdx;
  }

  return {
    initialState(players: MatchPlayer[]): ShanghaiState {
      return {
        round: 0,
        rounds: Array.from({ length: to - from + 1 }, (_, i) => from + i),
        players: players.map(() => ({
          points: 0,
          dartsThrown: 0,
          visit: 0,
          visitFlags: { s: false, d: false, t: false },
          shanghais: 0,
        })),
        current: 0,
        finished: false,
        winner: null,
        lastEvent: { seq: 0, kind: "score" },
      };
    },

    applyDart(prev, dart): ShanghaiState {
      if (prev.finished) return prev;
      const state: ShanghaiState = structuredClone(prev);
      const p = state.players[state.current];
      const seq = state.lastEvent.seq + 1;
      state.lastEvent = { seq, kind: "score" };
      const target = state.rounds[state.round];
      p.dartsThrown++;
      p.visit++;

      if (!dart.miss && dart.seg === target) {
        p.points += dartValue(dart);
        if (dart.mult === 1) p.visitFlags.s = true;
        else if (dart.mult === 2) p.visitFlags.d = true;
        else p.visitFlags.t = true;
      }

      if (p.visit >= 3) {
        // Shanghai (single + double + treble on the target) wins instantly.
        if (p.visitFlags.s && p.visitFlags.d && p.visitFlags.t) {
          p.shanghais++;
          state.finished = true;
          state.winner = state.current;
          state.lastEvent = { seq, kind: "win", text: "SHANGHAI!" };
          return state;
        }
        p.visit = 0;
        p.visitFlags = { s: false, d: false, t: false };
        state.current = (state.current + 1) % state.players.length;
        if (state.current === 0) {
          state.round++;
          if (state.round >= state.rounds.length) {
            state.finished = true;
            state.winner = maxPoints(state);
            state.lastEvent = { seq, kind: "win", text: "Game Shot!" };
          }
        }
      }
      return state;
    },

    isFinished: (s) => s.finished,
    winnerIndex: (s) => s.winner,
    currentPlayerIndex: (s) => s.current,

    botTarget(s): AimTarget {
      return { seg: s.rounds[s.round], ring: "treble" };
    },

    summaries(s, players): PlayerSummary[] {
      return players.map((mp, i) => {
        const p = s.players[i];
        return {
          player: mp,
          metric: p.points,
          lines: [
            { label: "Punkte", value: String(p.points) },
            { label: "Shanghais", value: String(p.shanghais) },
            { label: "Darts", value: String(p.dartsThrown) },
          ],
        };
      });
    },
  };
}
