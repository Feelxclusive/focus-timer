import { getDb } from '@/lib/db';

/**
 * Google Calendar OAuth2 — komplett serverseitig.
 * Tokens liegen in der lokalen SQLite-DB (oauth_tokens), nie im Client-Bundle.
 *
 * .env.local:
 *   GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET  (Google Cloud Console → OAuth-Client "Webanwendung")
 *   GOOGLE_REDIRECT_URI                      (Standard: http://localhost:3000/api/calendar/callback)
 *   GOOGLE_CALENDAR_IDS                      (Komma-Liste privater Kalender, Standard: primary)
 *   GOOGLE_BUSINESS_CALENDAR_IDS             (Komma-Liste der Business-Kalender, optional)
 */

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const SCOPE = 'https://www.googleapis.com/auth/calendar.readonly';

function clientConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error('GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET fehlen in .env.local');
  }
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI ?? 'http://localhost:3000/api/calendar/callback';
  return { clientId, clientSecret, redirectUri };
}

export function isConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function getAuthUrl(): string {
  const { clientId, redirectUri } = clientConfig();
  const url = new URL(AUTH_URL);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', SCOPE);
  url.searchParams.set('access_type', 'offline'); // liefert refresh_token
  url.searchParams.set('prompt', 'consent');
  return url.toString();
}

type StoredToken = {
  access_token: string | null;
  refresh_token: string | null;
  expires_at: number | null;
};

function readToken(): StoredToken | null {
  const row = getDb()
    .prepare('SELECT access_token, refresh_token, expires_at FROM oauth_tokens WHERE provider = ?')
    .get('google') as StoredToken | undefined;
  return row ?? null;
}

function writeToken(token: { access_token: string; refresh_token?: string; expires_in: number }) {
  const existing = readToken();
  const refreshToken = token.refresh_token ?? existing?.refresh_token ?? null;
  const expiresAt = Date.now() + (token.expires_in - 60) * 1000;
  getDb()
    .prepare(
      `INSERT INTO oauth_tokens (provider, access_token, refresh_token, expires_at, scope, updated_at)
       VALUES ('google', ?, ?, ?, ?, ?)
       ON CONFLICT(provider) DO UPDATE SET
         access_token = excluded.access_token,
         refresh_token = excluded.refresh_token,
         expires_at = excluded.expires_at,
         updated_at = excluded.updated_at`
    )
    .run(token.access_token, refreshToken, expiresAt, SCOPE, new Date().toISOString());
}

export function isConnected(): boolean {
  const token = readToken();
  return Boolean(token?.refresh_token);
}

export async function exchangeCode(code: string): Promise<void> {
  const { clientId, clientSecret, redirectUri } = clientConfig();
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });
  if (!res.ok) throw new Error(`Google Token-Austausch fehlgeschlagen: ${await res.text()}`);
  writeToken(await res.json());
}

async function getValidAccessToken(): Promise<string> {
  const token = readToken();
  if (!token?.refresh_token) throw new Error('Google Calendar ist nicht verbunden');

  if (token.access_token && token.expires_at && token.expires_at > Date.now()) {
    return token.access_token;
  }

  // Access-Token abgelaufen → serverseitiger Refresh
  const { clientId, clientSecret } = clientConfig();
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      refresh_token: token.refresh_token,
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) throw new Error(`Google Token-Refresh fehlgeschlagen: ${await res.text()}`);
  const fresh = await res.json();
  writeToken(fresh);
  return fresh.access_token as string;
}

export type CalendarEvent = {
  id: string;
  title: string;
  start: string; // ISO oder YYYY-MM-DD bei Ganztagesterminen
  end: string;
  allDay: boolean;
  day: 'today' | 'tomorrow';
  category: 'business' | 'privat';
  location?: string;
};

function parseIdList(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function fetchEvents(): Promise<{ events: CalendarEvent[] }> {
  const accessToken = await getValidAccessToken();

  const privateIds = parseIdList(process.env.GOOGLE_CALENDAR_IDS);
  if (privateIds.length === 0) privateIds.push('primary');
  const businessIds = parseIdList(process.env.GOOGLE_BUSINESS_CALENDAR_IDS);

  // Zeitfenster: heute 00:00 bis übermorgen 00:00 (Europe/Berlin)
  const now = new Date();
  const berlinDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(now);
  const timeMin = new Date(`${berlinDate}T00:00:00+02:00`);
  const timeMax = new Date(timeMin.getTime() + 2 * 24 * 60 * 60 * 1000);
  const tomorrowStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(
    new Date(timeMin.getTime() + 24 * 60 * 60 * 1000)
  );

  const calendars: Array<{ id: string; category: CalendarEvent['category'] }> = [
    ...privateIds.map((id) => ({ id, category: 'privat' as const })),
    ...businessIds.map((id) => ({ id, category: 'business' as const })),
  ];

  const all: CalendarEvent[] = [];
  for (const cal of calendars) {
    const url = new URL(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(cal.id)}/events`
    );
    url.searchParams.set('timeMin', timeMin.toISOString());
    url.searchParams.set('timeMax', timeMax.toISOString());
    url.searchParams.set('singleEvents', 'true');
    url.searchParams.set('orderBy', 'startTime');
    url.searchParams.set('maxResults', '30');

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Google Calendar API (${cal.id}): HTTP ${res.status}`);
    const body = await res.json();

    for (const item of body.items ?? []) {
      if (item.status === 'cancelled') continue;
      const allDay = Boolean(item.start?.date);
      const start: string = item.start?.dateTime ?? item.start?.date;
      const end: string = item.end?.dateTime ?? item.end?.date;
      if (!start) continue;
      const startDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(
        new Date(allDay ? `${start}T12:00:00` : start)
      );
      all.push({
        id: `${cal.id}:${item.id}`,
        title: item.summary ?? '(ohne Titel)',
        start,
        end,
        allDay,
        day: startDay === tomorrowStr ? 'tomorrow' : 'today',
        category: cal.category,
        location: item.location,
      });
    }
  }

  all.sort((a, b) => a.start.localeCompare(b.start));
  return { events: all };
}
