"use client";

import type { GameScreenProps } from "@/core/types";
import type { AtcState } from "./engine";

export default function AtcScreen({ state, players }: GameScreenProps<AtcState>) {
  return (
    <div className="space-y-2">
      {players.map((mp, i) => {
        const p = state.players[i];
        const active = state.current === i && !state.finished;
        const target = state.sequence[p.targetIdx];
        return (
          <div key={i} className={`flex items-center justify-between rounded-2xl p-4 ${active ? "bg-surface-800 ring-2 ring-accent" : "bg-surface-900"}`}>
            <div className="min-w-0">
              <div className={`truncate font-bold ${active ? "text-white" : "text-gray-400"}`}>{mp.name}</div>
              <div className="mt-1 h-2 w-40 max-w-full overflow-hidden rounded-full bg-surface-700">
                <div className="h-full rounded-full bg-accent" style={{ width: `${(p.targetIdx / state.sequence.length) * 100}%` }} />
              </div>
              <div className="mt-1 text-xs text-gray-500">
                {p.targetIdx}/{state.sequence.length} · {p.dartsThrown} Darts
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider text-gray-500">Ziel</div>
              <div className={`text-6xl font-black tabular-nums ${active ? "text-accent" : "text-gray-400"}`}>
                {p.targetIdx >= state.sequence.length ? "✓" : target === 25 ? "🎯" : target}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
