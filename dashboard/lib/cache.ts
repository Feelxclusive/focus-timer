import { getDb } from './db';

/**
 * Offline-Cache: Jedes Modul kann sein letztes erfolgreiches Ergebnis speichern.
 * Fällt der Live-Abruf aus (kein Internet), liefern die API-Routes den Cache
 * mit stale=true + Zeitstempel zurück, statt zu crashen.
 */

export type CachedResult<T> = {
  data: T;
  stale: boolean;
  updatedAt: string;
};

export function writeCache(moduleId: string, data: unknown): string {
  const updatedAt = new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO module_cache (module_id, payload, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(module_id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`
    )
    .run(moduleId, JSON.stringify(data), updatedAt);
  return updatedAt;
}

export function readCache<T>(moduleId: string): { data: T; updatedAt: string } | null {
  const row = getDb()
    .prepare('SELECT payload, updated_at FROM module_cache WHERE module_id = ?')
    .get(moduleId) as { payload: string; updated_at: string } | undefined;
  if (!row) return null;
  return { data: JSON.parse(row.payload) as T, updatedAt: row.updated_at };
}

/**
 * Standard-Muster für Live-Daten-Module:
 * 1. Live holen → cachen → frisch zurück.
 * 2. Live schlägt fehl → letzten Cache mit stale=true zurück.
 * 3. Kein Cache vorhanden → Fehler weiterwerfen.
 */
export async function liveWithFallback<T>(
  moduleId: string,
  fetcher: () => Promise<T>
): Promise<CachedResult<T>> {
  try {
    const data = await fetcher();
    const updatedAt = writeCache(moduleId, data);
    return { data, stale: false, updatedAt };
  } catch (err) {
    const cached = readCache<T>(moduleId);
    if (cached) {
      return { data: cached.data, stale: true, updatedAt: cached.updatedAt };
    }
    throw err;
  }
}
