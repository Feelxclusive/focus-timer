"use client";

import type { GameScreenProps } from "@/core/types";
import type { ShanghaiState } from "./engine";

export default function ShanghaiScreen({ state, players }: GameScreenProps<ShanghaiState>) {
  const target = state.rounds[Math.min(state.round, state.rounds.length - 1)];
  return (
    <div>
      <div className="mb-3 rounded-2xl bg-surface-800 p-4 text-center">
        <div className="text-xs uppercase tracking-widest text-gray-400">
          Runde {Math.min(state.round + 1, state.rounds.length)}/{state.rounds.length} · Ziel
        </div>
        <div className="text-7xl font-black text-accent">{target}</div>
        <div className="text-xs text-gray-500">Single + Double + Triple in einer Aufnahme = Shanghai = Sofortsieg</div>
      </div>
      <div className="space-y-2">
        {players.map((mp, i) => {
          const p = state.players[i];
          const active = state.current === i && !state.finished;
          return (
            <div key={i} className={`flex items-center justify-between rounded-xl px-4 py-3 ${active ? "bg-surface-800 ring-2 ring-accent" : "bg-surface-900"}`}>
              <div className={`truncate font-bold ${active ? "text-white" : "text-gray-400"}`}>
                {mp.name}
                {active && (
                  <span className="ml-2 text-xs font-semibold text-gray-500">
                    {["S", "D", "T"].filter((_, k) => [p.visitFlags.s, p.visitFlags.d, p.visitFlags.t][k]).join("+") || `${3 - p.visit} Darts`}
                  </span>
                )}
              </div>
              <div className={`text-3xl font-black tabular-nums ${active ? "text-accent" : "text-gray-300"}`}>{p.points}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
