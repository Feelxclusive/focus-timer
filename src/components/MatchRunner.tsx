"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { GameConfig, GameEvent, GameModule, MatchPlayer } from "@/core/types";
import { isBot } from "@/core/types";
import { useMatch } from "@/core/useMatch";
import { simulateThrowByLevelId } from "@/modules/bot/botEngine";
import { newId, saveGame } from "@/lib/db";
import { sfx } from "@/lib/sound";
import Keypad from "./Keypad";

interface MatchRunnerProps {
  module: GameModule;
  config: GameConfig;
  players: MatchPlayer[];
  onExit: () => void;
  onRestart: () => void;
}

const BOT_THROW_MS = 750;

/**
 * Mode-agnostic match host: owns the engine + dart history, drives bot
 * turns, plays sounds, saves the finished game and renders the module's
 * scoreboard between header and keypad. Game modules never deal with any
 * of this — they only reduce darts to state and render it.
 */
export default function MatchRunner({ module, config, players, onExit, onRestart }: MatchRunnerProps) {
  const engine = useMemo(() => module.createEngine(config), [module, config]);
  const { state, darts, addDart, undoDart, finished } = useMatch(engine, players);
  const [toast, setToast] = useState<string | null>(null);

  const current = engine.currentPlayerIndex(state);
  const botTurn = !finished && isBot(players[current]);

  // Bot loop: one dart per tick while it's a bot's turn.
  useEffect(() => {
    if (!botTurn) return;
    const levelId = players[current].botLevelId!;
    const t = setTimeout(() => {
      addDart(simulateThrowByLevelId(engine.botTarget(state), levelId));
    }, BOT_THROW_MS);
    return () => clearTimeout(t);
  }, [botTurn, state, engine, players, current, addDart]);

  // Sounds + toasts from engine events. The hide timer lives in a ref so
  // later state changes (e.g. bot darts) don't cancel it via effect cleanup.
  const lastSeq = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const ev = (state as { lastEvent?: GameEvent }).lastEvent;
    if (!ev || ev.seq === lastSeq.current) return;
    lastSeq.current = ev.seq;
    if (ev.kind === "bust") sfx.bust();
    else if (ev.kind === "big") sfx.highScore();
    else if (ev.kind === "win") sfx.gameShot(players[engine.winnerIndex(state) ?? 0]?.name);
    else if (ev.kind === "leg" || ev.kind === "set") sfx.highScore();
    else sfx.score();
    if (ev.text) {
      setToast(ev.text);
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToast(null), 1100);
    }
  }, [state, engine, players]);

  // Persist the finished game. A stable id makes re-saving after an
  // undo-and-replay overwrite the same record instead of duplicating it.
  const savedIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!finished || darts.length === 0) return;
    if (!savedIdRef.current) savedIdRef.current = newId();
    const winner = engine.winnerIndex(state);
    const sums = engine.summaries(state, players);
    void saveGame({
      id: savedIdRef.current,
      modeId: module.id,
      date: Date.now(),
      config,
      players: sums.map((s, i) => ({
        name: s.player.name,
        playerId: s.player.playerId,
        botLevelId: s.player.botLevelId,
        lines: s.lines,
        metric: s.metric,
        won: winner === i,
      })),
    });
  }, [finished, state, engine, players, module, config, darts.length]);

  const Screen = module.Screen;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between px-3 py-2">
        <button onClick={onExit} className="rounded-lg px-2 py-1 text-sm text-gray-400 active:bg-surface-700">
          ← Beenden
        </button>
        <div className="text-sm font-semibold tracking-wide text-gray-300">
          {module.icon} {module.name}
        </div>
        <div className="w-16 text-right text-xs text-gray-500">{darts.length} Darts</div>
      </header>

      <main className="flex-1 overflow-y-auto px-3 pb-2">
        <Screen state={state} players={players} config={config} darts={darts} />
      </main>

      <footer className="sticky bottom-0 border-t border-surface-700 bg-surface-950/95 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur">
        {botTurn && (
          <div className="mb-1.5 rounded-lg bg-surface-800 py-1.5 text-center text-sm text-accent">
            🤖 {players[current].name} wirft …{" "}
            <button onClick={undoDart} className="ml-2 text-xs text-gray-500 underline">
              Undo
            </button>
          </div>
        )}
        <Keypad onDart={addDart} onUndo={undoDart} disabled={botTurn || finished} undoDisabled={darts.length === 0} />
      </footer>

      {toast && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center">
          <div className="animate-pop rounded-2xl bg-surface-950/90 px-10 py-6 text-5xl font-black text-accent shadow-2xl">{toast}</div>
        </div>
      )}

      {finished && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-950/90 p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface-800 p-5 shadow-2xl">
            <div className="mb-1 text-center text-sm uppercase tracking-widest text-gray-400">Game Shot</div>
            <div className="mb-4 text-center text-3xl font-black text-accent">
              {engine.winnerIndex(state) !== null ? `${players[engine.winnerIndex(state)!].name} gewinnt!` : "Spiel beendet"}
            </div>
            <div className="mb-5 max-h-72 space-y-3 overflow-y-auto">
              {engine.summaries(state, players).map((s, i) => (
                <div key={i} className="rounded-xl bg-surface-900 p-3">
                  <div className="mb-1 font-bold text-white">
                    {s.player.name}
                    {engine.winnerIndex(state) === i && <span className="ml-2 text-gold">🏆</span>}
                  </div>
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-sm">
                    {s.lines.map((l) => (
                      <div key={l.label} className="flex justify-between">
                        <dt className="text-gray-400">{l.label}</dt>
                        <dd className="font-semibold text-gray-100">{l.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={onRestart} className="h-12 flex-1 rounded-xl bg-accent font-bold text-surface-950 active:bg-accent-dim">
                Revanche
              </button>
              <button onClick={undoDart} className="h-12 rounded-xl bg-surface-700 px-4 font-bold text-gray-200">
                ⟲
              </button>
              <Link href="/" className="flex h-12 flex-1 items-center justify-center rounded-xl bg-surface-700 font-bold text-gray-200">
                Menü
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
