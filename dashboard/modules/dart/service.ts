import { registerModuleTables } from '@/lib/db';

/**
 * Dart-Sparte TuS Mulmshorn — Freitext für nächste Schritte / Meilensteine.
 * Lokal in SQLite, funktioniert komplett offline.
 */

function db() {
  return registerModuleTables([
    {
      id: 'dart:001-notes',
      sql: `CREATE TABLE IF NOT EXISTS dart_notes (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        text TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL
      );`,
    },
  ]);
}

export function getNotes(): { text: string; updatedAt: string | null } {
  const row = db().prepare('SELECT text, updated_at FROM dart_notes WHERE id = 1').get() as
    | { text: string; updated_at: string }
    | undefined;
  return { text: row?.text ?? '', updatedAt: row?.updated_at ?? null };
}

export function saveNotes(text: string): void {
  db()
    .prepare(
      `INSERT INTO dart_notes (id, text, updated_at) VALUES (1, ?, ?)
       ON CONFLICT(id) DO UPDATE SET text = excluded.text, updated_at = excluded.updated_at`
    )
    .run(text, new Date().toISOString());
}
