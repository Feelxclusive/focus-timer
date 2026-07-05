'use client';

import { WidgetFrame } from '@/lib/WidgetFrame';

/**
 * Leeres Grundgerüst für zukünftige Module (Gesundheit, Aktien, Immobilien, …).
 * Zum Befüllen: eigenen Ordner unter /modules/<name> anlegen, Widget bauen,
 * API-Route unter /app/api/<name> ergänzen und in modules.config.ts registrieren.
 */
export function makePlaceholderWidget(icon: string, title: string, description: string) {
  return function PlaceholderWidget() {
    return (
      <WidgetFrame icon={icon} title={title}>
        <p className="text-sm text-ink-dim">{description}</p>
        <p className="mt-1 text-[11px] text-ink-faint">
          Platzhalter — Modul in <code>modules.config.ts</code> aktivieren und befüllen.
        </p>
      </WidgetFrame>
    );
  };
}
