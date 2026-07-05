import { fetchWeather } from '@/modules/weather/service';
import { fetchEvents, isConnected as calendarConnected } from '@/modules/calendar/google';
import { databaseIdFor, fetchTasks, isConfigured as notionConfigured } from '@/modules/notion/service';
import { getBusinessData } from '@/modules/business/service';
import { getNotes } from '@/modules/dart/service';
import { readCache, writeCache } from '@/lib/cache';

/**
 * Morgen-Briefing über die Anthropic API (eigener API-Key aus .env.local).
 * Direkter Zugriff auf https://api.anthropic.com/v1/messages — unabhängig
 * von Claude Desktop oder anderen Tools.
 *
 * .env.local:
 *   ANTHROPIC_API_KEY   (console.anthropic.com)
 *   ANTHROPIC_MODEL     (optional, Standard: claude-sonnet-4-6)
 */

const MODEL = process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-4-6';

export function isConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

/** Alle Quellen einsammeln — jede darf einzeln ausfallen (offline etc.). */
async function collectContext(): Promise<string> {
  const parts: string[] = [];
  const today = new Date().toLocaleDateString('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Berlin',
  });
  parts.push(`Datum: ${today}`);

  try {
    const w = await fetchWeather();
    parts.push(
      `Wetter (${w.location}): aktuell ${w.current.temperature}°C, ${w.current.label}. ` +
        w.daily
          .slice(0, 2)
          .map((d, i) => `${i === 0 ? 'Heute' : 'Morgen'} ${d.min}–${d.max}°C, ${d.label}, Regen ${d.precipitationChance}%`)
          .join('; ')
    );
  } catch {
    parts.push('Wetter: nicht verfügbar');
  }

  try {
    if (calendarConnected()) {
      const { events } = await fetchEvents();
      const fmt = (list: typeof events) =>
        list.length === 0
          ? 'keine Termine'
          : list
              .map(
                (e) =>
                  `${e.allDay ? 'ganztägig' : new Date(e.start).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' })} ${e.title} [${e.category}]`
              )
              .join('; ');
      parts.push(`Termine heute: ${fmt(events.filter((e) => e.day === 'today'))}`);
      parts.push(`Termine morgen: ${fmt(events.filter((e) => e.day === 'tomorrow'))}`);
    }
  } catch {
    parts.push('Kalender: nicht verfügbar');
  }

  if (notionConfigured()) {
    for (const list of ['business', 'dart'] as const) {
      const dbId = databaseIdFor(list);
      if (!dbId) continue;
      try {
        const tasks = await fetchTasks(dbId);
        const open = tasks.filter((t) => !t.done).map((t) => t.title);
        parts.push(
          `${list === 'business' ? 'Offene Business-To-Dos' : 'Offene Dart-Checkliste'}: ${
            open.length ? open.join('; ') : 'alles erledigt'
          }`
        );
      } catch {
        /* Quelle offline — überspringen */
      }
    }
  }

  try {
    const biz = getBusinessData();
    const c = biz.currentMonth;
    parts.push(
      `Setter-Business: ${Math.round(c.actual)}€ von ${Math.round(c.goal)}€ Monatsziel (${Math.round(
        (c.actual / c.goal) * 100
      )}%)`
    );
  } catch {
    /* lokal, sollte nie fehlen */
  }

  try {
    const notes = getNotes();
    if (notes.text.trim()) parts.push(`Dart-Sparte Notizen: ${notes.text.slice(0, 500)}`);
  } catch {
    /* optional */
  }

  return parts.join('\n');
}

export type Briefing = { text: string; generatedAt: string };

export async function generateBriefing(): Promise<Briefing> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY fehlt in .env.local');

  const context = await collectContext();

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1024,
      system:
        'Du bist ein persönlicher Assistent und schreibst ein kurzes Morgen-Briefing auf Deutsch. ' +
        'Fasse Wetter, Termine, offene Aufgaben und Business-Fortschritt prägnant zusammen. ' +
        'Priorisiere: Was ist heute wichtig? Maximal ~150 Wörter, klare Absätze, ohne Einleitung wie "Hier ist dein Briefing".',
      messages: [{ role: 'user', content: `Meine Daten für heute:\n\n${context}` }],
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Anthropic API: HTTP ${res.status} — ${body.slice(0, 200)}`);
  }

  const body = await res.json();
  const text = (body.content ?? [])
    .filter((b: any) => b.type === 'text')
    .map((b: any) => b.text)
    .join('\n')
    .trim();
  if (!text) throw new Error('Anthropic API lieferte keinen Text (stop_reason: ' + body.stop_reason + ')');

  const briefing: Briefing = { text, generatedAt: new Date().toISOString() };
  writeCache('briefing', briefing);
  return briefing;
}

export function getLastBriefing(): Briefing | null {
  return readCache<Briefing>('briefing')?.data ?? null;
}
