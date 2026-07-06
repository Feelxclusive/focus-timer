"use client";

import type { Player } from "@/core/types";

/**
 * Local-first data layer on IndexedDB. One object store per data type so new
 * modules can add their own stores in a future schema version without
 * touching existing data. No cloud, no server — everything stays on device.
 */

const DB_NAME = "dart-scorer";
const DB_VERSION = 1;

export interface GameRecordPlayer {
  name: string;
  playerId?: string;
  botLevelId?: string;
  /** Rendered stat lines, e.g. [{label:"3-Dart-Avg", value:"52.3"}]. */
  lines: { label: string; value: string }[];
  /** Primary numeric metric for trend charts (mode-specific). */
  metric?: number;
  won: boolean;
}

export interface GameRecord {
  id: string;
  modeId: string;
  date: number;
  config: Record<string, string | number | boolean>;
  players: GameRecordPlayer[];
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("players")) db.createObjectStore("players", { keyPath: "id" });
      if (!db.objectStoreNames.contains("games")) {
        const games = db.createObjectStore("games", { keyPath: "id" });
        games.createIndex("byMode", "modeId");
        games.createIndex("byDate", "date");
      }
      if (!db.objectStoreNames.contains("settings")) db.createObjectStore("settings", { keyPath: "key" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(store, mode);
        const req = fn(t.objectStore(store));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
        t.oncomplete = () => db.close();
      }),
  );
}

export function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// --- Players ---
export const listPlayers = () => tx<Player[]>("players", "readonly", (s) => s.getAll() as IDBRequest<Player[]>);
export const savePlayer = (p: Player) => tx("players", "readwrite", (s) => s.put(p));
export const deletePlayer = (id: string) => tx("players", "readwrite", (s) => s.delete(id));

// --- Games ---
export const listGames = () => tx<GameRecord[]>("games", "readonly", (s) => s.getAll() as IDBRequest<GameRecord[]>);
export const saveGame = (g: GameRecord) => tx("games", "readwrite", (s) => s.put(g));
export const deleteGame = (id: string) => tx("games", "readwrite", (s) => s.delete(id));

// --- Settings ---
export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  try {
    const row = await tx<{ key: string; value: T } | undefined>("settings", "readonly", (s) => s.get(key));
    return row ? row.value : fallback;
  } catch {
    return fallback;
  }
}
export const setSetting = <T,>(key: string, value: T) => tx("settings", "readwrite", (s) => s.put({ key, value }));
