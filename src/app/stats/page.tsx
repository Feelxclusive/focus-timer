"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import TrendChart from "@/components/TrendChart";
import { GAME_MODULES, getGameModule } from "@/config/games.config";
import { deleteGame, listGames, type GameRecord } from "@/lib/db";

/**
 * Stats are kept strictly per game mode — averages between modes are not
 * comparable, so there is no "overall" number anywhere.
 */
export default function StatsPage() {
  const [games, setGames] = useState<GameRecord[]>([]);
  const [modeId, setModeId] = useState<string>("x01");
  const [playerName, setPlayerName] = useState<string>("");

  useEffect(() => {
    void listGames().then((gs) => setGames(gs.sort((a, b) => a.date - b.date)));
  }, []);

  const modeGames = useMemo(() => games.filter((g) => g.modeId === modeId), [games, modeId]);

  const names = useMemo(() => {
    const set = new Set<string>();
    for (const g of modeGames) for (const p of g.players) if (!p.botLevelId) set.add(p.name);
    return Array.from(set);
  }, [modeGames]);

  const effectiveName = names.includes(playerName) ? playerName : names[0] ?? "";
  const mod = getGameModule(modeId);

  const entries = useMemo(() => {
    const out: { date: number; metric?: number; won: boolean; game: GameRecord }[] = [];
    for (const g of modeGames) {
      const p = g.players.find((pl) => pl.name === effectiveName);
      if (p) out.push({ date: g.date, metric: p.metric, won: p.won, game: g });
    }
    return out;
  }, [modeGames, effectiveName]);

  const metricPoints = entries.filter((e) => e.metric !== undefined).map((e) => ({ date: e.date, value: e.metric! }));
  const wins = entries.filter((e) => e.won).length;
  const bestMetric = metricPoints.length > 0 ? Math.max(...metricPoints.map((p) => p.value)) : null;
  const avgMetric = metricPoints.length > 0 ? metricPoints.reduce((a, p) => a + p.value, 0) / metricPoints.length : null;

  async function removeGame(id: string) {
    await deleteGame(id);
    setGames((gs) => gs.filter((g) => g.id !== id));
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-10">
      <header className="flex items-center gap-3 py-4">
        <Link href="/" className="rounded-lg px-2 py-1 text-gray-400 active:bg-surface-700">
          ←
        </Link>
        <h1 className="text-xl font-black text-white">📈 Statistik</h1>
      </header>

      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
        {GAME_MODULES.map((m) => (
          <button
            key={m.id}
            onClick={() => setModeId(m.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-bold ${
              modeId === m.id ? "bg-accent text-surface-950" : "bg-surface-800 text-gray-300"
            }`}
          >
            {m.icon} {m.name}
          </button>
        ))}
      </div>

      {names.length === 0 ? (
        <div className="rounded-xl bg-surface-900 p-6 text-center text-sm text-gray-500">
          Noch keine Spiele in diesem Modus. Spiel eins – dann gibt&apos;s hier Zahlen. 🎯
        </div>
      ) : (
        <>
          {names.length > 1 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {names.map((n) => (
                <button
                  key={n}
                  onClick={() => setPlayerName(n)}
                  className={`rounded-full px-3 py-1 text-sm font-semibold ${
                    effectiveName === n ? "bg-surface-600 text-white" : "bg-surface-900 text-gray-400"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          )}

          <div className="mb-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-surface-800 p-3">
              <div className="text-2xl font-black text-white">{entries.length}</div>
              <div className="text-[11px] uppercase tracking-wide text-gray-500">Spiele</div>
            </div>
            <div className="rounded-xl bg-surface-800 p-3">
              <div className="text-2xl font-black text-white">{wins}</div>
              <div className="text-[11px] uppercase tracking-wide text-gray-500">Siege</div>
            </div>
            <div className="rounded-xl bg-surface-800 p-3">
              <div className="text-2xl font-black text-accent">{bestMetric !== null ? (Number.isInteger(bestMetric) ? bestMetric : bestMetric.toFixed(1)) : "–"}</div>
              <div className="text-[11px] uppercase tracking-wide text-gray-500">Best</div>
            </div>
          </div>

          {mod?.metricLabel && (
            <section className="mb-4">
              <h2 className="mb-1 text-sm font-bold text-gray-300">
                {mod.metricLabel} – Verlauf
                {avgMetric !== null && <span className="ml-2 font-normal text-gray-500">Ø {avgMetric.toFixed(1)}</span>}
              </h2>
              <div className="rounded-xl bg-surface-900 p-2">
                <TrendChart points={metricPoints} label={mod.metricLabel} />
              </div>
            </section>
          )}

          <section>
            <h2 className="mb-2 text-sm font-bold text-gray-300">Spielhistorie</h2>
            <ul className="space-y-2">
              {[...entries].reverse().map((e) => (
                <li key={e.game.id} className="rounded-xl bg-surface-900 p-3">
                  <div className="mb-1 flex items-center justify-between text-xs text-gray-500">
                    <span>
                      {new Date(e.date).toLocaleDateString("de-DE")}{" "}
                      {new Date(e.date).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <button onClick={() => void removeGame(e.game.id)} className="text-danger/70 active:text-danger">
                      Löschen
                    </button>
                  </div>
                  <div className="space-y-0.5 text-sm">
                    {e.game.players.map((p, i) => (
                      <div key={i} className="flex justify-between">
                        <span className={p.won ? "font-bold text-accent" : "text-gray-300"}>
                          {p.won && "🏆 "}
                          {p.name}
                        </span>
                        <span className="tabular-nums text-gray-400">
                          {p.metric !== undefined ? (Number.isInteger(p.metric) ? p.metric : p.metric.toFixed(1)) : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
