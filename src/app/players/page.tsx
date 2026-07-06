"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Player } from "@/core/types";
import { deletePlayer, listGames, listPlayers, newId, savePlayer } from "@/lib/db";

export default function PlayersPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [stats, setStats] = useState<Record<string, { games: number; wins: number }>>({});
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    void listPlayers().then((ps) => setPlayers(ps.sort((a, b) => a.createdAt - b.createdAt)));
    void listGames().then((games) => {
      const s: Record<string, { games: number; wins: number }> = {};
      for (const g of games) {
        for (const p of g.players) {
          if (!p.playerId) continue;
          s[p.playerId] ??= { games: 0, wins: 0 };
          s[p.playerId].games++;
          if (p.won) s[p.playerId].wins++;
        }
      }
      setStats(s);
    });
  }, []);

  async function add() {
    const n = name.trim();
    if (!n) return;
    const p: Player = { id: newId(), name: n, createdAt: Date.now() };
    await savePlayer(p);
    setPlayers((ps) => [...ps, p]);
    setName("");
  }

  async function rename() {
    if (!editing) return;
    const p = players.find((x) => x.id === editing.id);
    if (!p || !editing.name.trim()) return setEditing(null);
    const updated = { ...p, name: editing.name.trim() };
    await savePlayer(updated);
    setPlayers((ps) => ps.map((x) => (x.id === p.id ? updated : x)));
    setEditing(null);
  }

  async function remove(id: string) {
    if (!window.confirm("Spieler löschen? Gespeicherte Spiele bleiben erhalten.")) return;
    await deletePlayer(id);
    setPlayers((ps) => ps.filter((p) => p.id !== id));
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-10">
      <header className="flex items-center gap-3 py-4">
        <Link href="/" className="rounded-lg px-2 py-1 text-gray-400 active:bg-surface-700">
          ←
        </Link>
        <h1 className="text-xl font-black text-white">👥 Spieler</h1>
      </header>

      <div className="mb-4 flex gap-1.5">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && void add()}
          placeholder="Name …"
          className="h-12 flex-1 rounded-xl border border-surface-600 bg-surface-900 px-3 text-white placeholder:text-gray-500 focus:border-accent focus:outline-none"
        />
        <button onClick={() => void add()} className="h-12 rounded-xl bg-accent px-5 font-black text-surface-950 active:bg-accent-dim">
          +
        </button>
      </div>

      {players.length === 0 && (
        <p className="rounded-xl bg-surface-900 p-6 text-center text-sm text-gray-500">
          Noch keine Profile. Profile machen deine Statistiken über Geräteneustarts hinweg auffindbar.
        </p>
      )}

      <ul className="space-y-2">
        {players.map((p) => {
          const s = stats[p.id];
          return (
            <li key={p.id} className="flex items-center gap-3 rounded-xl bg-surface-900 px-4 py-3">
              {editing?.id === p.id ? (
                <>
                  <input
                    autoFocus
                    value={editing.name}
                    onChange={(e) => setEditing({ id: p.id, name: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && void rename()}
                    className="h-10 min-w-0 flex-1 rounded-lg border border-accent bg-surface-800 px-2 text-white focus:outline-none"
                  />
                  <button onClick={() => void rename()} className="font-bold text-accent">
                    OK
                  </button>
                </>
              ) : (
                <>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold text-white">{p.name}</div>
                    <div className="text-xs text-gray-500">{s ? `${s.games} Spiele · ${s.wins} Siege` : "Noch keine Spiele"}</div>
                  </div>
                  <button onClick={() => setEditing({ id: p.id, name: p.name })} className="text-sm text-gray-400 active:text-white">
                    ✎
                  </button>
                  <button onClick={() => void remove(p.id)} className="text-sm text-danger/70 active:text-danger">
                    🗑
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
