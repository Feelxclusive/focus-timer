import type { ComponentType } from "react";

/** A single thrown dart. `seg` is 1–20 or 25 (bull); mult 2 on seg 25 = bullseye (50). */
export interface Dart {
  seg: number;
  mult: 1 | 2 | 3;
  /** True when the dart missed the board entirely (seg/mult ignored). */
  miss?: boolean;
}

export const MISS: Dart = { seg: 0, mult: 1, miss: true };

export function dartValue(d: Dart): number {
  return d.miss ? 0 : d.seg * d.mult;
}

export function dartLabel(d: Dart): string {
  if (d.miss) return "✕";
  if (d.seg === 25) return d.mult === 2 ? "Bull" : "25";
  return (d.mult === 3 ? "T" : d.mult === 2 ? "D" : "") + d.seg;
}

/** A stored player profile. */
export interface Player {
  id: string;
  name: string;
  createdAt: number;
}

/** A participant in a running match: a profile, a guest, or a bot. */
export interface MatchPlayer {
  name: string;
  playerId?: string;
  botLevelId?: string;
}

export function isBot(p: MatchPlayer): boolean {
  return !!p.botLevelId;
}

/** Where a bot should aim: a board segment + ring, or the geometric center point. */
export type Ring = "single" | "double" | "treble" | "bull" | "bullseye";

export interface AimTarget {
  seg: number; // 1–20; ignored for bull/bullseye
  ring: Ring;
}

/** Generic per-mode configuration values, assembled from GameOption defaults + user picks. */
export type GameConfig = Record<string, string | number | boolean>;

export type GameOption =
  | {
      type: "select";
      key: string;
      label: string;
      choices: { value: string | number; label: string }[];
      default: string | number;
    }
  | { type: "number"; key: string; label: string; min: number; max: number; step: number; default: number }
  | { type: "toggle"; key: string; label: string; default: boolean };

/**
 * Transient event emitted by engines after each dart, consumed by the shared
 * match runner for sounds and toasts. `seq` must increase with every dart so
 * repeated events of the same kind are detectable.
 */
export interface GameEvent {
  seq: number;
  kind: "score" | "bust" | "big" | "leg" | "set" | "win" | "info";
  text?: string;
}

/** One line of a finished game's per-player summary, shown post-game and stored. */
export interface StatLine {
  label: string;
  value: string;
}

export interface PlayerSummary {
  player: MatchPlayer;
  lines: StatLine[];
  /** Primary metric for history charts (e.g. 3-dart average, JDC total). */
  metric?: number;
}

/**
 * Pure game engine. State must be fully derivable by folding `applyDart`
 * over the dart history — undo is implemented centrally by replaying.
 */
export interface GameEngine<S = unknown> {
  initialState(players: MatchPlayer[]): S;
  applyDart(state: S, dart: Dart): S;
  isFinished(state: S): boolean;
  /** Index into players, or null for a draw / solo routines. */
  winnerIndex(state: S): number | null;
  currentPlayerIndex(state: S): number;
  /** Where a bot at the current player's position should aim right now. */
  botTarget(state: S): AimTarget;
  summaries(state: S, players: MatchPlayer[]): PlayerSummary[];
}

export interface GameScreenProps<S = unknown> {
  state: S;
  players: MatchPlayer[];
  config: GameConfig;
  /** Dart history of the whole match (for visit displays). */
  darts: Dart[];
}

/** A registered game mode. New modes plug in via games.config.ts without touching others. */
export interface GameModule<S = unknown> {
  id: string;
  name: string;
  icon: string;
  shortDescription: string;
  rules: string;
  minPlayers: number;
  maxPlayers: number;
  supportsBots: boolean;
  options: GameOption[];
  /** Label of the primary history metric, if the mode produces one (e.g. "3-Dart-Average"). */
  metricLabel?: string;
  createEngine(config: GameConfig): GameEngine<S>;
  Screen: ComponentType<GameScreenProps<S>>;
}

export function defaultConfig(mod: GameModule): GameConfig {
  const cfg: GameConfig = {};
  for (const o of mod.options) cfg[o.key] = o.default;
  return cfg;
}
