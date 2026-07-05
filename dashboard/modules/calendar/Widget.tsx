'use client';

import { WidgetFrame } from '@/lib/WidgetFrame';
import { useModuleData } from '@/lib/useModuleData';
import type { CalendarEvent } from './google';

type CalendarPayload = {
  events: CalendarEvent[];
  setup?: 'unconfigured' | 'disconnected';
};

function timeLabel(ev: CalendarEvent): string {
  if (ev.allDay) return 'ganztägig';
  return new Date(ev.start).toLocaleTimeString('de-DE', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Berlin',
  });
}

function EventList({ events }: { events: CalendarEvent[] }) {
  if (events.length === 0) return <p className="text-sm text-ink-dim">Keine Termine 🎉</p>;
  return (
    <ul className="flex flex-col gap-1.5">
      {events.map((ev) => (
        <li key={ev.id} className="flex items-center gap-2 text-sm">
          <span className="w-14 shrink-0 tabular-nums text-ink-dim text-xs">{timeLabel(ev)}</span>
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              ev.category === 'business' ? 'bg-accent' : 'bg-accent-good'
            }`}
            title={ev.category === 'business' ? 'Business' : 'Privat'}
          />
          <span className="truncate">{ev.title}</span>
          {ev.location && <span className="truncate text-xs text-ink-dim">· {ev.location}</span>}
        </li>
      ))}
    </ul>
  );
}

export function CalendarWidget() {
  const { data, stale, updatedAt, loading, error } = useModuleData<CalendarPayload>(
    '/api/calendar',
    10 * 60 * 1000
  );

  const today = data?.events.filter((e) => e.day === 'today') ?? [];
  const tomorrow = data?.events.filter((e) => e.day === 'tomorrow') ?? [];

  return (
    <WidgetFrame
      icon="📅"
      title="Termine"
      stale={stale}
      updatedAt={updatedAt}
      loading={loading}
      error={error}
    >
      {data?.setup === 'unconfigured' ? (
        <p className="text-sm text-ink-dim">
          Google-OAuth noch nicht eingerichtet — <code>GOOGLE_CLIENT_ID</code> und{' '}
          <code>GOOGLE_CLIENT_SECRET</code> in <code>.env.local</code> setzen (siehe README).
        </p>
      ) : data?.setup === 'disconnected' ? (
        <a
          href="/api/calendar/auth"
          className="inline-block rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-surface"
        >
          Mit Google Calendar verbinden
        </a>
      ) : (
        data && (
          <div className="flex flex-col gap-3">
            <div>
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink-dim">
                Heute
              </h3>
              <EventList events={today} />
            </div>
            <div>
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink-dim">
                Morgen
              </h3>
              <EventList events={tomorrow} />
            </div>
            <p className="flex gap-3 text-[11px] text-ink-dim">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-accent" /> Business
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-accent-good" /> Privat
              </span>
            </p>
          </div>
        )
      )}
    </WidgetFrame>
  );
}
