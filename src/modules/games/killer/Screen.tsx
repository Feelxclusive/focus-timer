"use client";

import type { GameScreenProps } from "@/core/types";
import type { KillerState } from "./engine";

export default function KillerScreen({ state, players }: GameScreenProps<KillerState>) {
  const cur = state.players[state.current];
  return (
    <div>
      <div className="mb-3 rounded-2xl bg-surface-800 p-4 text-center">
        <div className="text-xs uppercase tracking-widest text-gray-400">
          {players[state.current]?.name} {cur.isKiller ? "jagt" : "braucht"}
        </div>
        <div className="text-5xl font-black text-accent">{cur.isKiller ? "🔪 Doppel der Gegner" : `Doppel-${cur.number}`}</div>
      </div>
      <div className="space-y-2">
        {players.map((mp, i) => {
          const p = state.players[i];
          const active = state.current === i && !state.finished;
          const dead = p.lives <= 0;
          return (
            <div
              key={i}
              className={`flex items-center justify-between rounded-xl px-4 py-3 ${
                dead ? "bg-surface-900 opacity-40" : active ? "bg-surface-800 ring-2 ring-accent" : "bg-surface-900"
              }`}
            >
              <div className="min-w-0">
                <div className={`truncate font-bold ${active ? "text-white" : "text-gray-300"}`}>
                  {p.isKiller && !dead && <span className="mr-1">🔪</span>}
                  {mp.name}
                  {dead && <span className="ml-2 text-xs text-danger">☠ raus</span>}
                </div>
                <div className="text-xs text-gray-500">Doppel-{p.number}</div>
              </div>
              <div className="text-xl tracking-wider">
                {dead ? "💀" : "❤️".repeat(Math.max(0, p.lives))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
