/**
 * Notion API — Internal Integration Token aus .env.local (nie im Client).
 *
 * .env.local:
 *   NOTION_TOKEN            (Internal Integration Secret, notion.so/my-integrations)
 *   NOTION_DART_DB_ID       (Datenbank "Ausrüstung Steel-Dart"-Checkliste)
 *   NOTION_BUSINESS_DB_ID   (Datenbank Business-To-Dos: UG-Gründung, Setter-Leads)
 *
 * Die Integration muss mit beiden Datenbanken geteilt sein
 * (Datenbank öffnen → ··· → Verbindungen → Integration hinzufügen).
 */

const NOTION_VERSION = '2022-06-28';

export type NotionTask = {
  id: string;
  title: string;
  done: boolean;
  /** Name der Checkbox-Property — nötig für den Toggle-Bonus */
  checkboxProperty: string | null;
  url: string;
};

function notionToken(): string {
  const token = process.env.NOTION_TOKEN;
  if (!token) throw new Error('NOTION_TOKEN fehlt in .env.local');
  return token;
}

export function isConfigured(): boolean {
  return Boolean(process.env.NOTION_TOKEN);
}

async function notionFetch(path: string, init?: RequestInit) {
  const res = await fetch(`https://api.notion.com/v1${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${notionToken()}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Notion API ${path}: HTTP ${res.status} — ${body.slice(0, 200)}`);
  }
  return res.json();
}

/** Titel + Erledigt-Status generisch aus den Properties einer Notion-Seite ziehen. */
function parsePage(page: any): NotionTask {
  let title = '(ohne Titel)';
  let done = false;
  let checkboxProperty: string | null = null;

  for (const [name, prop] of Object.entries<any>(page.properties ?? {})) {
    if (prop.type === 'title') {
      title = (prop.title ?? []).map((t: any) => t.plain_text).join('') || title;
    } else if (prop.type === 'checkbox' && checkboxProperty === null) {
      checkboxProperty = name;
      done = Boolean(prop.checkbox);
    } else if (prop.type === 'status' && checkboxProperty === null) {
      const statusName = String(prop.status?.name ?? '').toLowerCase();
      done = ['done', 'erledigt', 'fertig', 'complete', 'completed'].includes(statusName);
    }
  }

  return { id: page.id, title, done, checkboxProperty, url: page.url };
}

/** Alle Einträge einer Datenbank laden; offene zuerst, erledigte am Ende. */
export async function fetchTasks(databaseId: string): Promise<NotionTask[]> {
  const tasks: NotionTask[] = [];
  let cursor: string | undefined;
  do {
    const body = await notionFetch(`/databases/${databaseId}/query`, {
      method: 'POST',
      body: JSON.stringify({ page_size: 100, start_cursor: cursor }),
    });
    tasks.push(...body.results.map(parsePage));
    cursor = body.has_more ? body.next_cursor : undefined;
  } while (cursor);

  return tasks.sort((a, b) => Number(a.done) - Number(b.done));
}

/** Bonus: Checkbox einer Aufgabe umschalten. */
export async function toggleTask(pageId: string, property: string, done: boolean): Promise<void> {
  await notionFetch(`/pages/${pageId}`, {
    method: 'PATCH',
    body: JSON.stringify({ properties: { [property]: { checkbox: done } } }),
  });
}

export function databaseIdFor(list: 'dart' | 'business'): string | null {
  return (
    (list === 'dart' ? process.env.NOTION_DART_DB_ID : process.env.NOTION_BUSINESS_DB_ID) ?? null
  );
}
