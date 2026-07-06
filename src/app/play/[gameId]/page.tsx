"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import GameSetup from "@/components/GameSetup";
import MatchRunner from "@/components/MatchRunner";
import { getGameModule } from "@/config/games.config";
import type { GameConfig, MatchPlayer } from "@/core/types";

export default function PlayPage() {
  const params = useParams<{ gameId: string }>();
  const router = useRouter();
  const module = getGameModule(params.gameId);
  const [match, setMatch] = useState<{ players: MatchPlayer[]; config: GameConfig; runId: number } | null>(null);

  if (!module) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <p className="text-gray-400">Unbekannter Spielmodus.</p>
        <Link href="/" className="rounded-xl bg-surface-700 px-4 py-2 font-bold text-white">
          Zurück zum Menü
        </Link>
      </div>
    );
  }

  if (!match) {
    return <GameSetup module={module} onStart={(players, config) => setMatch({ players, config, runId: 1 })} onBack={() => router.push("/")} />;
  }

  return (
    <MatchRunner
      key={match.runId}
      module={module}
      config={match.config}
      players={match.players}
      onExit={() => setMatch(null)}
      onRestart={() => setMatch((m) => (m ? { ...m, config: { ...m.config, seed: Date.now() }, runId: m.runId + 1 } : m))}
    />
  );
}
