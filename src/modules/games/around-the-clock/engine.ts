import type { AimTarget, Dart, GameConfig, GameEngine, GameEvent, MatchPlayer, PlayerSummary } from "@/core/types";

export interface AtcPlayerState {
  targetIdx: number;
  dartsThrown: number;
  hits: number;
  visit: number;
}

export interface AtcState {
  sequence: number[];
  players: AtcPlayerState[];
  current: number;
  finished: boolean;
  winner: number | null;
  lastEvent: GameEvent;
}

export function createAtcEngine(config: GameConfig): GameEngine<AtcState> {
  const variant = (config.variant as string) ?? "single"; // single | double | treble
  const includeBull = config.includeBull !== false;

  function isHit(dart: Dart, target: number): boolean {
    if (dart.miss || dart.seg !== target) return false;
    if (target === 25) return variant === "single" ? true : dart.mult === 2;
    if (variant === "double") return dart.mult === 2;
    if (variant === "treble") return dart.mult === 3;
    return true;
  }

  return {
    initialState(players: MatchPlayer[]): AtcState {
      const sequence = Array.from({ length: 20 }, (_, i) => i + 1);
      if (includeBull) sequence.push(25);
      return {
        sequence,
        players: players.map(() => ({ targetIdx: 0, dartsThrown: 0, hits: 0, visit: 0 })),
        current: 0,
        finished: false,
        winner: null,
        lastEvent: { seq: 0, kind: "score" },
      };
    },

    applyDart(prev, dart): AtcState {
      if (prev.finished) return prev;
      const state: AtcState = structuredClone(prev);
      const p = state.players[state.current];
      const seq = state.lastEvent.seq + 1;
      state.lastEvent = { seq, kind: "score" };
      p.dartsThrown++;
      p.visit++;

      const target = state.sequence[p.targetIdx];
      if (isHit(dart, target)) {
        p.hits++;
        p.targetIdx++;
        if (p.targetIdx >= state.sequence.length) {
          state.finished = true;
          state.winner = state.current;
          state.lastEvent = { seq, kind: "win", text: "Game Shot!" };
          return state;
        }
        state.lastEvent = { seq, kind: "big" };
      }

      if (p.visit >= 3) {
        p.visit = 0;
        state.current = (state.current + 1) % state.players.length;
      }
      return state;
    },

    isFinished: (s) => s.finished,
    winnerIndex: (s) => s.winner,
    currentPlayerIndex: (s) => s.current,

    botTarget(s): AimTarget {
      const p = s.players[s.current];
      const target = s.sequence[p.targetIdx];
      if (target === 25) return { seg: 25, ring: variant === "single" ? "bull" : "bullseye" };
      const ring = variant === "double" ? "double" : variant === "treble" ? "treble" : "single";
      return { seg: target, ring };
    },

    summaries(s, players): PlayerSummary[] {
      return players.map((mp, i) => {
        const p = s.players[i];
        const rate = p.dartsThrown > 0 ? (p.hits / p.dartsThrown) * 100 : 0;
        return {
          player: mp,
          metric: p.hits,
          lines: [
            { label: "Fortschritt", value: `${p.targetIdx}/${s.sequence.length}` },
            { label: "Trefferquote", value: `${rate.toFixed(0)}%` },
            { label: "Darts", value: String(p.dartsThrown) },
          ],
        };
      });
    },
  };
}
