import { registerModuleTables } from '@/lib/db';

/**
 * Setter-Business-Tracker — rein lokal, eigene Tabelle in der gemeinsamen SQLite-DB.
 * Monatsziel Standard: 6.000 € netto (pro Monat überschreibbar).
 */

const DEFAULT_GOAL = 6000;

function db() {
  return registerModuleTables([
    {
      id: 'business:001-entries',
      sql: `CREATE TABLE IF NOT EXISTS business_entries (
        month TEXT PRIMARY KEY,   -- 'YYYY-MM'
        goal REAL NOT NULL,
        actual REAL NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL
      );`,
    },
  ]);
}

export type BusinessEntry = { month: string; goal: number; actual: number };
export type BusinessData = {
  currentMonth: BusinessEntry;
  history: BusinessEntry[]; // letzte 12 Monate inkl. aktuellem, chronologisch
};

export function currentMonthKey(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Berlin',
    year: 'numeric',
    month: '2-digit',
  })
    .format(new Date())
    .slice(0, 7);
}

export function getBusinessData(): BusinessData {
  const rows = db()
    .prepare('SELECT month, goal, actual FROM business_entries ORDER BY month DESC LIMIT 12')
    .all() as BusinessEntry[];

  const current = currentMonthKey();
  const byMonth = new Map(rows.map((r) => [r.month, r]));
  const currentEntry = byMonth.get(current) ?? { month: current, goal: DEFAULT_GOAL, actual: 0 };

  const history = [...byMonth.values()];
  if (!byMonth.has(current)) history.push(currentEntry);
  history.sort((a, b) => a.month.localeCompare(b.month));

  return { currentMonth: currentEntry, history };
}

export function upsertEntry(month: string, actual: number, goal?: number): void {
  if (!/^\d{4}-\d{2}$/.test(month)) throw new Error('Monat muss YYYY-MM sein');
  db()
    .prepare(
      `INSERT INTO business_entries (month, goal, actual, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(month) DO UPDATE SET
         actual = excluded.actual,
         goal = COALESCE(?, business_entries.goal),
         updated_at = excluded.updated_at`
    )
    .run(month, goal ?? DEFAULT_GOAL, actual, new Date().toISOString(), goal ?? null);
}
