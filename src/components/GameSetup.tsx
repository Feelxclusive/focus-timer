"use client";

import { useEffect, useState } from "react";
import type { GameConfig, GameModule, MatchPlayer, Player } from "@/core/types";
import { defaultConfig } from "@/core/types";
import { BOT_LEVELS } from "@/modules/bot/bot.config";
import { listPlayers, newId, savePlayer } from "@/lib/db";

interface GameSetupProps {
  module: GameModule;
  onStart: (players: MatchPlayer[], config: GameConfig) => void;
  onBack: () => void;
}

/**
 * Generic pre-game screen driven entirely by the module's option schema —
 * new game modes get a full setup UI without writing one.
 */
export default function GameSetup({ module, onStart, onBack }: GameSetupProps) {
  const [profiles, setProfiles] = useState<Player[]>([]);
  const [selected, setSelected] = useState<MatchPlayer[]>([]);
  const [newName, setNewName] = useState("");
  const [botLevel, setBotLevel] = useState(BOT_LEVELS[1].id);
  const [config, setConfig] = useState<GameConfig>(() => {
    const base = defaultConfig(module);
    if (typeof window !== "undefined") {
      try {
        const saved = window.localStorage.getItem(`dart-scorer.cfg.${module.id}`);
        if (saved) return { ...base, ...JSON.parse(saved) };
      } catch {
        /* corrupted config — fall back to defaults */
      }
    }
    return base;
  });

  useEffect(() => {
    void listPlayers().then((ps) => setProfiles(ps.sort((a, b) => a.createdAt - b.createdAt)));
  }, []);

  function setOpt(key: string, value: string | number | boolean) {
    setConfig((c) => {
      const next = { ...c, [key]: value };
      window.localStorage.setItem(`dart-scorer.cfg.${module.id}`, JSON.stringify(next));
      return next;
    });
  }

  function addProfile(p: Player) {
    if (selected.length >= module.maxPlayers) return;
    if (selected.some((s) => s.playerId === p.id)) return;
    setSelected((s) => [...s, { name: p.name, playerId: p.id }]);
  }

  async function addNewPlayer() {
    const name = newName.trim();
    if (!name) return;
    const p: Player = { id: newId(), name, createdAt: Date.now() };
    await savePlayer(p);
    setProfiles((ps) => [...ps, p]);
    setNewName("");
    addProfile(p);
  }

  function addBot() {
    if (selected.length >= module.maxPlayers) return;
    const level = BOT_LEVELS.find((l) => l.id === botLevel)!;
    const count = selected.filter((s) => s.botLevelId).length;
    setSelected((s) => [...s, { name: `🤖 ${level.name}${count > 0 ? ` ${count + 1}` : ""}`, botLevelId: level.id }]);
  }

  const canStart = selected.length >= module.minPlayers && selected.length <= module.maxPlayers;

  return (
    <div className="mx-auto max-w-lg px-4 pb-8">
      <header className="flex items-center gap-3 py-4">
        <button onClick={onBack} className="rounded-lg px-2 py-1 text-gray-400 active:bg-surface-700">
          ←
        </button>
        <div>
          <h1 className="text-xl font-black text-white">
            {module.icon} {module.name}
          </h1>
          <p className="text-xs text-gray-400">{module.shortDescription}</p>
        </div>
      </header>

      <section className="mb-5">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-gray-400">
          Spieler ({selected.length}/{module.maxPlayers})
        </h2>
        {selected.length > 0 && (
          <ul className="mb-3 space-y-1.5">
            {selected.map((p, i) => (
              <li key={i} className="flex items-center justify-between rounded-xl bg-surface-800 px-3 py-2">
                <span className="font-semibold text-white">
                  <span className="mr-2 text-xs text-gray-500">{i + 1}.</span>
                  {p.name}
                </span>
                <button
                  onClick={() => setSelected((s) => s.filter((_, j) => j !== i))}
                  className="rounded-lg px-2 py-1 text-sm text-danger active:bg-danger/20"
                >
                  Entfernen
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-1.5">
          {profiles
            .filter((p) => !selected.some((s) => s.playerId === p.id))
            .map((p) => (
              <button
                key={p.id}
                onClick={() => addProfile(p)}
                className="rounded-full bg-surface-700 px-4 py-2 text-sm font-semibold text-gray-100 active:bg-accent active:text-surface-950"
              >
                + {p.name}
              </button>
            ))}
        </div>
        <div className="mt-2 flex gap-1.5">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void addNewPlayer()}
            placeholder="Neuer Spieler …"
            className="h-11 flex-1 rounded-xl border border-surface-600 bg-surface-900 px-3 text-white placeholder:text-gray-500 focus:border-accent focus:outline-none"
          />
          <button onClick={() => void addNewPlayer()} className="h-11 rounded-xl bg-surface-700 px-4 font-bold text-gray-100 active:bg-surface-600">
            +
          </button>
        </div>
        {module.supportsBots && (
          <div className="mt-2 flex gap-1.5">
            <select
              value={botLevel}
              onChange={(e) => setBotLevel(e.target.value)}
              className="h-11 flex-1 rounded-xl border border-surface-600 bg-surface-900 px-2 text-white focus:border-accent focus:outline-none"
            >
              {BOT_LEVELS.map((l) => (
                <option key={l.id} value={l.id}>
                  🤖 {l.name} · {l.targetAverage}
                </option>
              ))}
            </select>
            <button onClick={addBot} className="h-11 rounded-xl bg-surface-700 px-4 font-bold text-gray-100 active:bg-surface-600">
              + Bot
            </button>
          </div>
        )}
      </section>

      {module.options.length > 0 && (
        <section className="mb-6 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">Optionen</h2>
          {module.options.map((opt) => (
            <div key={opt.key}>
              <div className="mb-1.5 text-sm font-semibold text-gray-200">{opt.label}</div>
              {opt.type === "select" && (
                <div className="flex flex-wrap gap-1.5">
                  {opt.choices.map((ch) => (
                    <button
                      key={String(ch.value)}
                      onClick={() => setOpt(opt.key, ch.value)}
                      className={`rounded-xl px-4 py-2 text-sm font-bold ${
                        config[opt.key] === ch.value ? "bg-accent text-surface-950" : "bg-surface-700 text-gray-200 active:bg-surface-600"
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>
              )}
              {opt.type === "number" && (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setOpt(opt.key, Math.max(opt.min, Number(config[opt.key]) - opt.step))}
                    className="h-11 w-11 rounded-xl bg-surface-700 text-xl font-bold text-white active:bg-surface-600"
                  >
                    −
                  </button>
                  <span className="min-w-12 text-center text-xl font-black text-accent">{String(config[opt.key])}</span>
                  <button
                    onClick={() => setOpt(opt.key, Math.min(opt.max, Number(config[opt.key]) + opt.step))}
                    className="h-11 w-11 rounded-xl bg-surface-700 text-xl font-bold text-white active:bg-surface-600"
                  >
                    +
                  </button>
                </div>
              )}
              {opt.type === "toggle" && (
                <button
                  onClick={() => setOpt(opt.key, !config[opt.key])}
                  className={`rounded-xl px-4 py-2 text-sm font-bold ${
                    config[opt.key] ? "bg-accent text-surface-950" : "bg-surface-700 text-gray-300"
                  }`}
                >
                  {config[opt.key] ? "An" : "Aus"}
                </button>
              )}
            </div>
          ))}
        </section>
      )}

      <button
        disabled={!canStart}
        onClick={() => onStart(selected, { ...config, seed: Date.now() })}
        className="h-14 w-full rounded-2xl bg-accent text-lg font-black text-surface-950 active:bg-accent-dim disabled:opacity-30"
      >
        {canStart ? "🎯 Spiel starten" : `Mindestens ${module.minPlayers} Spieler wählen`}
      </button>

      <details className="mt-6 rounded-xl bg-surface-900 p-3 text-sm text-gray-300">
        <summary className="cursor-pointer font-semibold text-gray-200">Regeln</summary>
        <p className="mt-2 whitespace-pre-line leading-relaxed">{module.rules}</p>
      </details>
    </div>
  );
}
