import type { AimTarget, Dart, GameConfig, GameEngine, MatchPlayer, PlayerSummary } from "@/core/types";
import { dartValue } from "@/core/types";
import { bestAim, canFinish, type OutMode } from "./checkout";

export interface X01PlayerState {
  score: number;
  legs: number;
  sets: number;
  dartsThrown: number;
  pointsScored: number;
  visit: Dart[];
  visitStartScore: number;
  checkoutDarts: number;
  checkoutHits: number;
  highestFinish: number;
  count180: number;
  count26: number;
  bestVisit: number;
  lastVisitSum: number | null;
  lastVisitBust: boolean;
}

export interface X01Event {
  seq: number;
  kind: "score" | "bust" | "big" | "leg" | "set" | "win";
  text?: string;
}

export interface X01State {
  players: X01PlayerState[];
  current: number;
  legStarter: number;
  finished: boolean;
  winner: number | null;
  lastEvent: X01Event;
}

interface X01Config {
  startScore: number;
  outMode: OutMode;
  bestOfLegs: number;
  bestOfSets: number;
}

export function parseX01Config(config: GameConfig): X01Config {
  return {
    startScore: Number(config.startScore ?? 501),
    outMode: (config.outMode as OutMode) ?? "double",
    bestOfLegs: Number(config.bestOfLegs ?? 1),
    bestOfSets: Number(config.bestOfSets ?? 1),
  };
}

function freshPlayer(startScore: number): X01PlayerState {
  return {
    score: startScore,
    legs: 0,
    sets: 0,
    dartsThrown: 0,
    pointsScored: 0,
    visit: [],
    visitStartScore: startScore,
    checkoutDarts: 0,
    checkoutHits: 0,
    highestFinish: 0,
    count180: 0,
    count26: 0,
    bestVisit: 0,
    lastVisitSum: null,
    lastVisitBust: false,
  };
}

/** Is the remaining score directly takeable with one dart under this out mode? */
function onAFinish(score: number, outMode: OutMode): boolean {
  if (outMode === "single") return score === 50 || score === 25 || score <= 20 || (score <= 40 && score % 2 === 0) || (score <= 60 && score % 3 === 0);
  if (outMode === "double") return score === 50 || (score <= 40 && score % 2 === 0);
  return score === 50 || (score <= 40 && score % 2 === 0) || (score <= 60 && score % 3 === 0);
}

function isValidFinisher(dart: Dart, outMode: OutMode): boolean {
  if (dart.miss) return false;
  if (outMode === "single") return true;
  const isDouble = dart.mult === 2; // includes bullseye (25 × 2)
  if (outMode === "double") return isDouble;
  return isDouble || dart.mult === 3;
}

export function createX01Engine(config: GameConfig): GameEngine<X01State> {
  const cfg = parseX01Config(config);
  const legsToWinSet = Math.floor(cfg.bestOfLegs / 2) + 1;
  const setsToWinMatch = Math.floor(cfg.bestOfSets / 2) + 1;

  function endVisit(state: X01State, p: X01PlayerState, bust: boolean) {
    const visitSum = bust ? 0 : p.visitStartScore - p.score;
    p.pointsScored += visitSum;
    p.lastVisitSum = bust ? 0 : visitSum;
    p.lastVisitBust = bust;
    if (!bust) {
      if (visitSum === 180) p.count180++;
      if (visitSum === 26) p.count26++;
      if (visitSum > p.bestVisit) p.bestVisit = visitSum;
    }
    p.visit = [];
    state.current = (state.current + 1) % state.players.length;
    state.players[state.current].visitStartScore = state.players[state.current].score;
  }

  function startNextLeg(state: X01State) {
    for (const pl of state.players) {
      pl.score = cfg.startScore;
      pl.visit = [];
      pl.visitStartScore = cfg.startScore;
      pl.lastVisitSum = null;
      pl.lastVisitBust = false;
    }
    state.legStarter = (state.legStarter + 1) % state.players.length;
    state.current = state.legStarter;
  }

  return {
    initialState(players: MatchPlayer[]): X01State {
      return {
        players: players.map(() => freshPlayer(cfg.startScore)),
        current: 0,
        legStarter: 0,
        finished: false,
        winner: null,
        lastEvent: { seq: 0, kind: "score" },
      };
    },

    applyDart(prev: X01State, dart: Dart): X01State {
      if (prev.finished) return prev;
      const state: X01State = structuredClone(prev);
      const p = state.players[state.current];
      const seq = state.lastEvent.seq + 1;

      if (p.visit.length === 0) p.visitStartScore = p.score;
      if (onAFinish(p.score, cfg.outMode)) p.checkoutDarts++;

      const value = dartValue(dart);
      const newScore = p.score - value;
      p.visit.push(dart);
      p.dartsThrown++;

      const won = newScore === 0 && isValidFinisher(dart, cfg.outMode);
      const bust = !won && (newScore < 0 || (cfg.outMode !== "single" && newScore === 1) || newScore === 0);

      if (won) {
        const finish = p.visitStartScore;
        p.score = 0;
        p.checkoutHits++;
        if (finish > p.highestFinish) p.highestFinish = finish;
        endVisit(state, p, false);
        p.legs++;
        let kind: X01Event["kind"] = "leg";
        if (p.legs >= legsToWinSet) {
          p.sets++;
          kind = "set";
          if (p.sets >= setsToWinMatch) {
            state.finished = true;
            state.winner = prev.current;
            kind = "win";
          } else {
            for (const o of state.players) o.legs = 0;
          }
        }
        if (!state.finished) startNextLeg(state);
        state.lastEvent = { seq, kind, text: kind === "win" ? "Game Shot!" : kind === "set" ? "Set!" : "Leg!" };
        return state;
      }

      if (bust) {
        p.score = p.visitStartScore;
        endVisit(state, p, true);
        state.lastEvent = { seq, kind: "bust", text: "Bust!" };
        return state;
      }

      p.score = newScore;
      if (p.visit.length >= 3) {
        const sum = p.visitStartScore - p.score;
        endVisit(state, p, false);
        state.lastEvent = { seq, kind: sum >= 100 ? "big" : "score", text: sum >= 100 ? `${sum}!` : undefined };
      } else {
        state.lastEvent = { seq, kind: "score" };
      }
      return state;
    },

    isFinished: (s) => s.finished,
    winnerIndex: (s) => s.winner,
    currentPlayerIndex: (s) => s.current,

    botTarget(s): AimTarget {
      const p = s.players[s.current];
      const dartsLeft = 3 - p.visit.length;
      return bestAim(p.score, dartsLeft, cfg.outMode).target;
    },

    summaries(s, players): PlayerSummary[] {
      return players.map((mp, i) => {
        const p = s.players[i];
        const avg = p.dartsThrown > 0 ? (p.pointsScored / p.dartsThrown) * 3 : 0;
        const coQuote = p.checkoutDarts > 0 ? (p.checkoutHits / p.checkoutDarts) * 100 : 0;
        return {
          player: mp,
          metric: Math.round(avg * 100) / 100,
          lines: [
            { label: "3-Dart-Average", value: avg.toFixed(2) },
            { label: "Checkout-Quote", value: p.checkoutDarts > 0 ? `${coQuote.toFixed(0)}% (${p.checkoutHits}/${p.checkoutDarts})` : "–" },
            { label: "Höchstes Finish", value: p.highestFinish > 0 ? String(p.highestFinish) : "–" },
            { label: "180er", value: String(p.count180) },
            { label: "26er", value: String(p.count26) },
            { label: "Beste Aufnahme", value: p.bestVisit > 0 ? String(p.bestVisit) : "–" },
            { label: "Darts", value: String(p.dartsThrown) },
          ],
        };
      });
    },
  };
}

export { canFinish };
