import Link from "next/link";
import { GAME_MODULES } from "@/config/games.config";

export default function Home() {
  return (
    <div className="mx-auto max-w-lg px-4 pb-10">
      <header className="py-6 text-center">
        <h1 className="text-3xl font-black tracking-tight text-white">
          🎯 Dart<span className="text-accent">Scorer</span>
        </h1>
        <p className="mt-1 text-sm text-gray-400">Lokal. Offline. Schnell.</p>
      </header>

      <nav className="mb-6 grid grid-cols-3 gap-2 text-center text-sm font-bold">
        <Link href="/stats" className="rounded-xl bg-surface-800 py-3 text-gray-200 active:bg-surface-700">
          📈 Statistik
        </Link>
        <Link href="/players" className="rounded-xl bg-surface-800 py-3 text-gray-200 active:bg-surface-700">
          👥 Spieler
        </Link>
        <Link href="/settings" className="rounded-xl bg-surface-800 py-3 text-gray-200 active:bg-surface-700">
          ⚙️ Optionen
        </Link>
      </nav>

      <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-gray-400">Spielmodi</h2>
      <div className="space-y-2">
        {GAME_MODULES.map((m) => (
          <Link
            key={m.id}
            href={`/play/${m.id}`}
            className="flex items-center gap-4 rounded-2xl bg-surface-800 p-4 transition-colors active:bg-surface-700"
          >
            <span className="text-3xl">{m.icon}</span>
            <span className="min-w-0">
              <span className="block font-bold text-white">{m.name}</span>
              <span className="block truncate text-sm text-gray-400">{m.shortDescription}</span>
            </span>
            <span className="ml-auto text-gray-500">›</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
