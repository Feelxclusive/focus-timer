"use client";

import type { GameScreenProps } from "@/core/types";
import { dartLabel } from "@/core/types";
import { finishRoute } from "./checkout";
import { parseX01Config, type X01State } from "./engine";

export default function X01Screen({ state, players, config }: GameScreenProps<X01State>) {
  const cfg = parseX01Config(config);
  const showSets = cfg.bestOfSets > 1;
  const two = players.length === 2;

  return (
    <div className={two ? "grid grid-cols-2 gap-2" : "space-y-2"}>
      {players.map((mp, i) => {
        const p = state.players[i];
        const active = state.current === i && !state.finished;
        const avg = p.dartsThrown > 0 ? ((p.pointsScored / p.dartsThrown) * 3).toFixed(1) : "0.0";
        const route = active ? finishRoute(p.score, 3 - p.visit.length, cfg.outMode) : null;
        return (
          <div
            key={i}
            className={`rounded-2xl p-3 transition-colors ${active ? "bg-surface-800 ring-2 ring-accent" : "bg-surface-900"} ${
              two ? "text-center" : "flex items-center justify-between gap-3 text-left"
            }`}
          >
            <div className={two ? "" : "min-w-0 flex-1"}>
              <div className="flex items-center justify-between gap-2">
                <div className={`truncate font-bold ${active ? "text-white" : "text-gray-400"}`}>{mp.name}</div>
                <div className="shrink-0 text-xs font-semibold text-gray-400">
                  {showSets && <span className="mr-2">Sets {p.sets}</span>}
                  {(cfg.bestOfLegs > 1 || showSets) && <span>Legs {p.legs}</span>}
                </div>
              </div>
              <div className={`font-black tabular-nums ${active ? "text-accent" : "text-gray-300"} ${two ? "text-7xl" : "text-5xl"}`}>
                {p.score}
              </div>
              <div className="text-xs text-gray-500">
                Ø {avg}
                {p.lastVisitSum !== null && (
                  <span className={`ml-2 ${p.lastVisitBust ? "text-danger" : ""}`}>
                    Letzte: {p.lastVisitBust ? "BUST" : p.lastVisitSum}
                  </span>
                )}
              </div>
            </div>

            {active && (
              <div className={two ? "mt-2" : "shrink-0"}>
                <div className="flex justify-center gap-1.5">
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      className={`inline-flex h-9 min-w-11 items-center justify-center rounded-lg px-1 text-sm font-bold ${
                        p.visit[d] ? "bg-surface-700 text-white" : "border border-dashed border-surface-600 text-surface-600"
                      }`}
                    >
                      {p.visit[d] ? dartLabel(p.visit[d]) : "·"}
                    </span>
                  ))}
                </div>
                {route && (
                  <div className="mt-1.5 text-center text-sm font-bold text-gold">Finish: {route.join(" · ")}</div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
