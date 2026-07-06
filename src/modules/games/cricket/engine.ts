import type { AimTarget, Dart, GameConfig, GameEngine, GameEvent, MatchPlayer, PlayerSummary } from "@/core/types";

export const CRICKET_NUMBERS = [20, 19, 18, 17, 16, 15, 25] as const;

export interface CricketPlayerState {
  marks: Record<number, number>;
  points: number;
  totalMarks: number;
  dartsThrown: number;
  visit: Dart[];
}

export interface CricketState {
  players: CricketPlayerState[];
  current: number;
  finished: boolean;
  winner: number | null;
  lastEvent: GameEvent;
}

function freshPlayer(): CricketPlayerState {
  const marks: Record<number, number> = {};
  for (const n of CRICKET_NUMBERS) marks[n] = 0;
  return { marks, points: 0, totalMarks: 0, dartsThrown: 0, visit: [] };
}

function allClosed(p: CricketPlayerState): boolean {
  return CRICKET_NUMBERS.every((n) => p.marks[n] >= 3);
}

export function createCricketEngine(config: GameConfig): GameEngine<CricketState> {
  const cutThroat = config.variant === "cutthroat";

  function checkWin(state: CricketState): void {
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      if (!allClosed(p)) continue;
      const others = state.players.filter((_, j) => j !== i);
      const leads = cutThroat ? others.every((o) => p.points <= o.points) : others.every((o) => p.points >= o.points);
      if (leads) {
        state.finished = true;
        state.winner = i;
        state.lastEvent = { ...state.lastEvent, kind: "win", text: "Game Shot!" };
        return;
      }
    }
  }

  return {
    initialState(players: MatchPlayer[]): CricketState {
      return {
        players: players.map(freshPlayer),
        current: 0,
        finished: false,
        winner: null,
        lastEvent: { seq: 0, kind: "score" },
      };
    },

    applyDart(prev, dart): CricketState {
      if (prev.finished) return prev;
      const state: CricketState = structuredClone(prev);
      const p = state.players[state.current];
      const seq = state.lastEvent.seq + 1;
      state.lastEvent = { seq, kind: "score" };
      p.visit.push(dart);
      p.dartsThrown++;

      const seg = dart.seg;
      if (!dart.miss && (CRICKET_NUMBERS as readonly number[]).includes(seg)) {
        const hits = seg === 25 ? Math.min(dart.mult, 2) : dart.mult;
        const before = p.marks[seg];
        const after = Math.min(3, before + hits);
        p.marks[seg] = after;
        p.totalMarks += hits;
        const overflow = before + hits - 3;
        if (before < 3 && after === 3) state.lastEvent = { seq, kind: "big", text: seg === 25 ? "Bull zu!" : `${seg} zu!` };
        if (overflow > 0) {
          if (cutThroat) {
            // Punish everyone who still has the number open.
            for (let j = 0; j < state.players.length; j++) {
              if (j !== state.current && state.players[j].marks[seg] < 3) state.players[j].points += overflow * seg;
            }
          } else if (state.players.some((o, j) => j !== state.current && o.marks[seg] < 3)) {
            p.points += overflow * seg;
          }
        }
        checkWin(state);
      }

      if (!state.finished && p.visit.length >= 3) {
        p.visit = [];
        state.current = (state.current + 1) % state.players.length;
      }
      return state;
    },

    isFinished: (s) => s.finished,
    winnerIndex: (s) => s.winner,
    currentPlayerIndex: (s) => s.current,

    botTarget(s): AimTarget {
      const p = s.players[s.current];
      // Close own numbers first (highest value first), then score/punish on
      // numbers opponents still have open.
      for (const n of CRICKET_NUMBERS) {
        if (p.marks[n] < 3) return n === 25 ? { seg: 25, ring: "bullseye" } : { seg: n, ring: "treble" };
      }
      for (const n of CRICKET_NUMBERS) {
        if (s.players.some((o, j) => j !== s.current && o.marks[n] < 3)) {
          return n === 25 ? { seg: 25, ring: "bullseye" } : { seg: n, ring: "treble" };
        }
      }
      return { seg: 20, ring: "treble" };
    },

    summaries(s, players): PlayerSummary[] {
      return players.map((mp, i) => {
        const p = s.players[i];
        const mpr = p.dartsThrown > 0 ? (p.totalMarks / p.dartsThrown) * 3 : 0;
        return {
          player: mp,
          metric: Math.round(mpr * 100) / 100,
          lines: [
            { label: "Punkte", value: String(p.points) },
            { label: "Marks/Runde (MPR)", value: mpr.toFixed(2) },
            { label: "Geschlossen", value: `${CRICKET_NUMBERS.filter((n) => p.marks[n] >= 3).length}/7` },
            { label: "Darts", value: String(p.dartsThrown) },
          ],
        };
      });
    },
  };
}
