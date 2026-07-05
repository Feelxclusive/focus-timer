import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

/**
 * Gemeinsame lokale SQLite-DB für alle Module.
 * Jedes Modul registriert seine eigenen Tabellen über eine Migration —
 * so kollidiert nichts und neue Module brauchen das Grundgerüst nicht anzufassen.
 */

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = process.env.DASHBOARD_DB_PATH ?? path.join(DATA_DIR, 'dashboard.db');

type Migration = {
  /** eindeutig pro Modul, z.B. "business:001" */
  id: string;
  sql: string;
};

// Zentrale Kern-Tabellen (Cache für Offline-Fähigkeit, OAuth-Tokens, Migrations-Log)
const CORE_MIGRATIONS: Migration[] = [
  {
    id: 'core:001-cache',
    sql: `CREATE TABLE IF NOT EXISTS module_cache (
      module_id TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );`,
  },
  {
    id: 'core:002-oauth',
    sql: `CREATE TABLE IF NOT EXISTS oauth_tokens (
      provider TEXT PRIMARY KEY,
      access_token TEXT,
      refresh_token TEXT,
      expires_at INTEGER,
      scope TEXT,
      updated_at TEXT NOT NULL
    );`,
  },
];

let db: Database.Database | null = null;
const appliedInSession = new Set<string>();

function open(): Database.Database {
  if (db) return db;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.exec(`CREATE TABLE IF NOT EXISTS _migrations (
    id TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL
  );`);
  for (const m of CORE_MIGRATIONS) applyMigration(db, m);
  return db;
}

function applyMigration(database: Database.Database, m: Migration) {
  if (appliedInSession.has(m.id)) return;
  const row = database.prepare('SELECT id FROM _migrations WHERE id = ?').get(m.id);
  if (!row) {
    database.exec(m.sql);
    database
      .prepare('INSERT INTO _migrations (id, applied_at) VALUES (?, ?)')
      .run(m.id, new Date().toISOString());
  }
  appliedInSession.add(m.id);
}

export function getDb(): Database.Database {
  return open();
}

/**
 * Von Modulen aufgerufen, um ihre eigenen Tabellen anzulegen.
 * Idempotent — kann bei jedem Request aufgerufen werden.
 */
export function registerModuleTables(migrations: Migration[]): Database.Database {
  const database = open();
  for (const m of migrations) applyMigration(database, m);
  return database;
}
