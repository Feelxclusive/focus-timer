'use client';

import { makePlaceholderWidget } from '@/lib/PlaceholderWidget';

/**
 * Gesundheits-Modul (Platzhalter).
 * Geplant: Schritte, Schlaf, Training — später ggf. Apple Health / Garmin / Whoop.
 * Eigene Tabellen über registerModuleTables([{ id: 'health:001-…', sql: … }]) anlegen.
 */
export const HealthWidget = makePlaceholderWidget(
  '❤️',
  'Gesundheit',
  'Schritte, Schlaf, Training — Anbindung an Apple Health / Garmin / Whoop folgt.'
);
