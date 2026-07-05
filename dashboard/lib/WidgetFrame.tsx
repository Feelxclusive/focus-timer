'use client';

import type { ReactNode } from 'react';

function formatTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Berlin',
    });
  } catch {
    return iso;
  }
}

/**
 * Einheitlicher Rahmen für alle Widgets: Header mit Icon/Titel,
 * Offline-Hinweis ("zuletzt aktualisiert am …") und Fehlerdarstellung.
 */
export function WidgetFrame({
  icon,
  title,
  stale,
  updatedAt,
  error,
  loading,
  action,
  children,
}: {
  icon: string;
  title: string;
  stale?: boolean;
  updatedAt?: string | null;
  error?: string | null;
  loading?: boolean;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-line bg-surface-raised p-4 flex flex-col gap-3">
      <header className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold tracking-wide text-ink">
          <span aria-hidden>{icon}</span>
          {title}
        </h2>
        <div className="flex items-center gap-2">
          {stale && updatedAt && (
            <span
              className="rounded-full border border-accent-warm/40 bg-accent-warm/10 px-2 py-0.5 text-[11px] text-accent-warm"
              title="Keine Internetverbindung — es werden gespeicherte Daten angezeigt"
            >
              offline · Stand {formatTimestamp(updatedAt)}
            </span>
          )}
          {action}
        </div>
      </header>
      {loading ? (
        <p className="text-sm text-ink-dim animate-pulse">Lade…</p>
      ) : error ? (
        <p className="text-sm text-accent-bad">{error}</p>
      ) : (
        children
      )}
    </section>
  );
}
