import type { ComponentType } from 'react';

/**
 * Plugin-Vertrag für Dashboard-Module.
 *
 * Ein neues Modul hinzufügen:
 *   1. Ordner /modules/<name> mit einer Widget-Komponente (Client Component)
 *   2. API-Route(n) unter /app/api/<name>/route.ts (falls Daten nötig)
 *   3. Eigene Tabellen über registerModuleTables() in lib/db.ts (falls Persistenz nötig)
 *   4. Modul-Definition in modules.config.ts registrieren — fertig.
 *
 * Das Grundgerüst (Grid, Layout, Datenschicht) muss dafür nie angefasst werden.
 */
export type ModuleDefinition = {
  /** eindeutige ID, entspricht Ordner- und API-Namen */
  id: string;
  /** Anzeigename im Widget-Header */
  title: string;
  /** Emoji-Icon im Widget-Header */
  icon: string;
  /** Sortierung im Grid (kleiner = weiter oben) */
  order: number;
  /** volle Breite im Grid? (sonst halbe Breite ab md-Breakpoint) */
  fullWidth?: boolean;
  /** deaktivierte Module werden nicht gerendert (z.B. Platzhalter) */
  enabled: boolean;
  /** Widget-Komponente fürs Dashboard-Grid */
  Widget: ComponentType;
};
