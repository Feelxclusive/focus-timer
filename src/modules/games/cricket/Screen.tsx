"use client";

import type { GameScreenProps } from "@/core/types";
import { dartLabel } from "@/core/types";
import { CRICKET_NUMBERS, type CricketState } from "./engine";

function MarkIcon({ marks }: { marks: number }) {
  return (
    <span className={`inline-flex h-7 w-7 items-center justify-center rounded-md text-sm font-black ${
      marks >= 3 ? "bg-accent text-surface-950" : marks > 0 ? "bg-surface-700 text-accent" : "bg-surface-800 text-surface-600"
    }`}>
      {marks === 0 ? "·" : marks === 1 ? "／" : marks === 2 ? "✕" : "⊗"}
    </span>
  );
}

export default function CricketScreen({ state, players, config }: GameScreenProps<CricketState>) {
  const cutThroat = config.variant === "cutthroat";
  return (
    <div>
      <div className="mb-2 grid gap-2" style={{ gridTemplateColumns: `repeat(${players.length}, 1fr)` }}>
        {players.map((mp, i) => {
          const p = state.players[i];
          const active = state.current === i && !state.finished;
          return (
            <div key={i} className={`rounded-xl p-2 text-center ${active ? "bg-surface-800 ring-2 ring-accent" : "bg-surface-900"}`}>
              <div className={`truncate text-sm font-bold ${active ? "text-white" : "text-gray-400"}`}>{mp.name}</div>
              <div className={`text-4xl font-black tabular-nums ${active ? "text-accent" : "text-gray-300"}`}>{p.points}</div>
              {cutThroat && <div className="text-[10px] uppercase text-gray-500">weniger ist besser</div>}
              {active && (
                <div className="mt-1 flex justify-center gap-1">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="inline-flex h-6 min-w-8 items-center justify-center rounded bg-surface-700 px-1 text-xs font-bold text-white">
                      {p.visit[d] ? dartLabel(p.visit[d]) : "·"}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl bg-surface-900">
        {CRICKET_NUMBERS.map((n) => (
          <div key={n} className="grid items-center gap-2 border-b border-surface-800 px-3 py-1 last:border-0"
            style={{ gridTemplateColumns: `3rem repeat(${players.length}, 1fr)` }}>
            <div className="text-lg font-black text-gray-200">{n === 25 ? "Bull" : n}</div>
            {state.players.map((p, i) => (
              <div key={i} className="text-center">
                <MarkIcon marks={p.marks[n]} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
