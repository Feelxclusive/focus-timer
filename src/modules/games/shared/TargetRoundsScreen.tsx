"use client";

import type { GameScreenProps } from "@/core/types";
import type { RoundTarget, TargetRoundsState } from "./targetRounds";

/** Shared scoreboard for Halve It–style games. */
export default function TargetRoundsScreen({
  state,
  players,
  targets,
}: GameScreenProps<TargetRoundsState> & { targets: RoundTarget[] }) {
  const round = Math.min(state.round, targets.length - 1);
  return (
    <div>
      <div className="mb-3 rounded-2xl bg-surface-800 p-4 text-center">
        <div className="text-xs uppercase tracking-widest text-gray-400">
          Runde {round + 1}/{targets.length} · Ziel
        </div>
        <div className="text-6xl font-black text-accent">{targets[round].label}</div>
        <div className="text-xs text-gray-500">Kein Treffer in der Aufnahme → Punkte halbiert!</div>
      </div>

      <div className="mb-3 flex flex-wrap justify-center gap-1">
        {targets.map((t, i) => (
          <span
            key={i}
            className={`rounded-md px-2 py-0.5 text-xs font-bold ${
              i < state.round ? "bg-surface-800 text-gray-500" : i === state.round ? "bg-accent text-surface-950" : "bg-surface-900 text-gray-400"
            }`}
          >
            {t.label}
          </span>
        ))}
      </div>

      <div className="space-y-2">
        {players.map((mp, i) => {
          const p = state.players[i];
          const active = state.current === i && !state.finished;
          return (
            <div key={i} className={`flex items-center justify-between rounded-xl px-4 py-3 ${active ? "bg-surface-800 ring-2 ring-accent" : "bg-surface-900"}`}>
              <div className="min-w-0">
                <div className={`truncate font-bold ${active ? "text-white" : "text-gray-400"}`}>{mp.name}</div>
                {active && <div className="text-xs text-gray-500">Aufnahme: +{p.visitPoints} · {3 - p.visit} Darts übrig</div>}
              </div>
              <div className={`text-3xl font-black tabular-nums ${active ? "text-accent" : "text-gray-300"}`}>{p.points}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
