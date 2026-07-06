"use client";

import type { GameScreenProps } from "@/core/types";
import { JDC_PLAN, jdcGrade, type JdcState } from "./engine";

const PART_NAMES = ["Shanghai 10–15", "Doubles 1–20 + Bull", "Shanghai 15–20"];

export default function JdcScreen({ state, players }: GameScreenProps<JdcState>) {
  const cur = state.players[state.current];
  const visit = JDC_PLAN[Math.min(cur.visitIdx, JDC_PLAN.length - 1)];
  const targetLabel =
    visit.kind === "bull" ? "Bull" : visit.kind === "double" ? `D${visit.targetSeg}` : String(visit.targetSeg);

  return (
    <div>
      <div className="mb-3 rounded-2xl bg-surface-800 p-4 text-center">
        <div className="text-xs uppercase tracking-widest text-gray-400">
          Teil {visit.part}: {PART_NAMES[visit.part - 1]}
        </div>
        <div className="text-7xl font-black text-accent">{targetLabel}</div>
        <div className="text-xs text-gray-500">
          {visit.kind === "shanghai"
            ? `3 Darts nur auf die ${visit.targetSeg} · S+D+T = Shanghai-Bonus +100`
            : visit.kind === "double"
              ? "1 Dart · Treffer = 50 Punkte"
              : "1 Dart · Bullseye = 50 + 50 Bonus"}
        </div>
      </div>

      <div className="space-y-2">
        {players.map((mp, i) => {
          const p = state.players[i];
          const active = state.current === i && !state.finished;
          const grade = jdcGrade(p.score + p.visitPoints);
          return (
            <div key={i} className={`rounded-xl px-4 py-3 ${active ? "bg-surface-800 ring-2 ring-accent" : "bg-surface-900"}`}>
              <div className="flex items-center justify-between">
                <div className={`truncate font-bold ${active ? "text-white" : "text-gray-400"}`}>{mp.name}</div>
                <div className={`text-3xl font-black tabular-nums ${active ? "text-accent" : "text-gray-300"}`}>
                  {p.score + p.visitPoints}
                </div>
              </div>
              <div className="mt-1 flex items-center justify-between text-xs text-gray-500">
                <span>
                  T1 {p.partScores[0]} · T2 {p.partScores[1]} · T3 {p.partScores[2]}
                  {p.visitPoints > 0 && <span className="text-accent"> · Aufnahme +{p.visitPoints}</span>}
                </span>
                <span
                  className="rounded-md px-2 py-0.5 font-bold"
                  style={{ backgroundColor: grade.color, color: grade.name === "Weiß" || grade.name === "Gelb" ? "#111" : "#fff" }}
                >
                  {grade.name}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-700">
                <div className="h-full rounded-full bg-accent" style={{ width: `${(p.visitIdx / JDC_PLAN.length) * 100}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 rounded-xl bg-surface-900 p-3 text-center text-[11px] leading-relaxed text-gray-500">
        JDC-Skala: Weiß 0–149 · Lila 150–299 · Gelb 300–449 · Grün 450–599 · Blau 600–699 · Rot 700–849 · Schwarz 850+
      </div>
    </div>
  );
}
