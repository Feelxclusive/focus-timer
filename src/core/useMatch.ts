"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { Dart, GameEngine, MatchPlayer } from "./types";

/**
 * Central match controller. Keeps the full dart history as the single source
 * of truth; game state is a fold of the engine over that history. Undo is
 * therefore trivially correct for every mode: drop the last dart and replay.
 */
export function useMatch<S>(engine: GameEngine<S>, players: MatchPlayer[]) {
  const [darts, setDarts] = useState<Dart[]>([]);
  // Cache replays: history is append/pop only, so incremental fold is safe.
  const cache = useRef<{ darts: Dart[]; state: S } | null>(null);

  const state = useMemo(() => {
    const c = cache.current;
    let s: S;
    let from = 0;
    if (c && darts.length > c.darts.length && c.darts.every((d, i) => darts[i] === d)) {
      s = c.state;
      from = c.darts.length;
    } else {
      s = engine.initialState(players);
    }
    for (let i = from; i < darts.length; i++) s = engine.applyDart(s, darts[i]);
    cache.current = { darts, state: s };
    return s;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [darts, engine, players]);

  const addDart = useCallback(
    (d: Dart) => {
      setDarts((prev) => prev.concat(d));
    },
    [setDarts],
  );

  const undoDart = useCallback(() => {
    cache.current = null;
    setDarts((prev) => prev.slice(0, -1));
  }, [setDarts]);

  const finished = engine.isFinished(state);

  return { state, darts, addDart, undoDart, finished };
}
