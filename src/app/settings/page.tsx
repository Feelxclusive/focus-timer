"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { setSoundEnabled, sfx, soundEnabled } from "@/lib/sound";
import { listGames, listPlayers, saveGame, savePlayer, type GameRecord } from "@/lib/db";
import type { Player } from "@/core/types";

export default function SettingsPage() {
  const [sound, setSound] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setSound(soundEnabled());
  }, []);

  function toggleSound() {
    const next = !sound;
    setSound(next);
    setSoundEnabled(next);
    if (next) sfx.highScore();
  }

  async function exportData() {
    const [players, games] = await Promise.all([listPlayers(), listGames()]);
    const blob = new Blob([JSON.stringify({ version: 1, players, games }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dart-scorer-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importData(file: File) {
    try {
      const data = JSON.parse(await file.text()) as { players?: Player[]; games?: GameRecord[] };
      for (const p of data.players ?? []) await savePlayer(p);
      for (const g of data.games ?? []) await saveGame(g);
      setMessage(`Import ok: ${data.players?.length ?? 0} Spieler, ${data.games?.length ?? 0} Spiele.`);
    } catch {
      setMessage("Import fehlgeschlagen – Datei ungültig.");
    }
  }

  function wipe() {
    if (!window.confirm("Wirklich ALLE lokalen Daten (Spieler, Spiele, Statistiken) löschen?")) return;
    indexedDB.deleteDatabase("dart-scorer");
    window.localStorage.clear();
    setMessage("Alles gelöscht.");
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-10">
      <header className="flex items-center gap-3 py-4">
        <Link href="/" className="rounded-lg px-2 py-1 text-gray-400 active:bg-surface-700">
          ←
        </Link>
        <h1 className="text-xl font-black text-white">⚙️ Einstellungen</h1>
      </header>

      <section className="mb-4 rounded-xl bg-surface-900 p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-bold text-white">Sound & Caller</div>
            <div className="text-xs text-gray-500">Treffer-Sounds und „Game Shot“-Ansage</div>
          </div>
          <button
            onClick={toggleSound}
            className={`h-8 w-14 rounded-full p-1 transition-colors ${sound ? "bg-accent" : "bg-surface-600"}`}
            aria-pressed={sound}
          >
            <span className={`block h-6 w-6 rounded-full bg-white transition-transform ${sound ? "translate-x-6" : ""}`} />
          </button>
        </div>
      </section>

      <section className="mb-4 space-y-2 rounded-xl bg-surface-900 p-4">
        <div className="font-bold text-white">Daten (alles bleibt lokal)</div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => void exportData()} className="rounded-xl bg-surface-700 px-4 py-2 text-sm font-bold text-gray-100 active:bg-surface-600">
            ⬇ Backup exportieren
          </button>
          <label className="cursor-pointer rounded-xl bg-surface-700 px-4 py-2 text-sm font-bold text-gray-100 active:bg-surface-600">
            ⬆ Backup importieren
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && void importData(e.target.files[0])}
            />
          </label>
          <button onClick={wipe} className="rounded-xl bg-danger/20 px-4 py-2 text-sm font-bold text-danger active:bg-danger/40">
            Alle Daten löschen
          </button>
        </div>
        {message && <p className="text-sm text-accent">{message}</p>}
      </section>

      <section className="rounded-xl bg-surface-900 p-4 text-sm leading-relaxed text-gray-400">
        <div className="mb-1 font-bold text-white">Über</div>
        <p>
          DartScorer läuft komplett offline auf deinem Gerät – keine Cloud, kein Konto. Als PWA installierbar: im Browser-Menü
          „Zum Startbildschirm hinzufügen“ wählen. Bot-Schwierigkeiten lassen sich in <code className="text-gray-300">src/modules/bot/bot.config.ts</code> feinjustieren.
        </p>
      </section>
    </div>
  );
}
