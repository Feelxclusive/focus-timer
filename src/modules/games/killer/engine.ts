import type { AimTarget, GameConfig, GameEngine, GameEvent, MatchPlayer, PlayerSummary } from "@/core/types";

export interface KillerPlayerState {
  number: number;
  lives: number;
  isKiller: boolean;
  kills: number;
  dartsThrown: number;
  visit: number;
}

export interface KillerState {
  players: KillerPlayerState[];
  current: number;
  finished: boolean;
  winner: number | null;
  lastEvent: GameEvent;
}

/** Deterministic PRNG so the number draw survives undo-replays for a given match seed. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createKillerEngine(config: GameConfig): GameEngine<KillerState> {
  const startLives = Number(config.lives ?? 3);
  const seed = Number(config.seed ?? 1);

  function alive(p: KillerPlayerState): boolean {
    return p.lives > 0;
  }

  function nextAlive(state: KillerState, from: number): number {
    let i = from;
    for (let step = 0; step < state.players.length; step++) {
      i = (i + 1) % state.players.length;
      if (alive(state.players[i])) return i;
    }
    return from;
  }

  function checkEnd(state: KillerState, seq: number) {
    const living = state.players.map((p, i) => [p, i] as const).filter(([p]) => alive(p));
    if (living.length === 1) {
      state.finished = true;
      state.winner = living[0][1];
      state.lastEvent = { seq, kind: "win", text: "Game Shot!" };
    }
  }

  return {
    initialState(players: MatchPlayer[]): KillerState {
      const rnd = mulberry32(seed);
      const pool = Array.from({ length: 20 }, (_, i) => i + 1);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      return {
        players: players.map((_, i) => ({
          number: pool[i],
          lives: startLives,
          isKiller: false,
          kills: 0,
          dartsThrown: 0,
          visit: 0,
        })),
        current: 0,
        finished: false,
        winner: null,
        lastEvent: { seq: 0, kind: "score" },
      };
    },

    applyDart(prev, dart): KillerState {
      if (prev.finished) return prev;
      const state: KillerState = structuredClone(prev);
      const p = state.players[state.current];
      const seq = state.lastEvent.seq + 1;
      state.lastEvent = { seq, kind: "score" };
      p.dartsThrown++;
      p.visit++;

      if (!dart.miss && dart.mult === 2 && dart.seg !== 25) {
        if (!p.isKiller) {
          if (dart.seg === p.number) {
            p.isKiller = true;
            state.lastEvent = { seq, kind: "big", text: "KILLER!" };
          }
        } else if (dart.seg === p.number) {
          // A killer hitting their own double costs a life.
          p.lives--;
          state.lastEvent = { seq, kind: "bust", text: "Eigentor!" };
        } else {
          const victimIdx = state.players.findIndex((o, j) => j !== state.current && alive(o) && o.number === dart.seg);
          if (victimIdx >= 0) {
            const victim = state.players[victimIdx];
            victim.lives--;
            p.kills++;
            state.lastEvent = { seq, kind: "big", text: victim.lives <= 0 ? "Eliminiert!" : "Treffer!" };
          }
        }
        checkEnd(state, seq);
        if (state.finished) return state;
      }

      if (!alive(p) || p.visit >= 3) {
        p.visit = 0;
        state.current = nextAlive(state, state.current);
      }
      return state;
    },

    isFinished: (s) => s.finished,
    winnerIndex: (s) => s.winner,
    currentPlayerIndex: (s) => s.current,

    botTarget(s): AimTarget {
      const p = s.players[s.current];
      if (!p.isKiller) return { seg: p.number, ring: "double" };
      // Hunt the living opponent with the most lives (break ties toward killers).
      let best: { seg: number; score: number } | null = null;
      for (let j = 0; j < s.players.length; j++) {
        if (j === s.current) continue;
        const o = s.players[j];
        if (o.lives <= 0) continue;
        const score = o.lives + (o.isKiller ? 0.5 : 0);
        if (!best || score > best.score) best = { seg: o.number, score };
      }
      return { seg: best?.seg ?? 20, ring: "double" };
    },

    summaries(s, players): PlayerSummary[] {
      return players.map((mp, i) => {
        const p = s.players[i];
        return {
          player: mp,
          metric: p.kills,
          lines: [
            { label: "Zahl", value: String(p.number) },
            { label: "Leben übrig", value: String(Math.max(0, p.lives)) },
            { label: "Abgenommene Leben", value: String(p.kills) },
            { label: "Darts", value: String(p.dartsThrown) },
          ],
        };
      });
    },
  };
}
