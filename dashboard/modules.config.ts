import type { ModuleDefinition } from '@/lib/module-types';
import { WeatherWidget } from '@/modules/weather/Widget';
import { CalendarWidget } from '@/modules/calendar/Widget';
import { NotionBusinessWidget } from '@/modules/notion/Widget';
import { BusinessWidget } from '@/modules/business/Widget';
import { DartWidget } from '@/modules/dart/Widget';
import { BriefingWidget } from '@/modules/briefing/Widget';
import { HealthWidget } from '@/modules/health/Widget';
import { StocksWidget } from '@/modules/stocks/Widget';
import { RealEstateWidget } from '@/modules/realestate/Widget';

/**
 * Zentrale Modul-Registry.
 * Neue Module hier eintragen — Grid, Layout und Datenschicht bleiben unangetastet.
 */
export const modules: ModuleDefinition[] = [
  {
    id: 'weather',
    title: 'Wetter',
    icon: '🌤️',
    order: 10,
    fullWidth: true,
    enabled: true,
    Widget: WeatherWidget,
  },
  {
    id: 'calendar',
    title: 'Termine',
    icon: '📅',
    order: 20,
    enabled: true,
    Widget: CalendarWidget,
  },
  {
    id: 'notion',
    title: 'Business-To-Dos',
    icon: '✅',
    order: 30,
    enabled: true,
    Widget: NotionBusinessWidget,
  },
  {
    id: 'business',
    title: 'Setter-Business',
    icon: '📈',
    order: 40,
    enabled: true,
    Widget: BusinessWidget,
  },
  {
    id: 'dart',
    title: 'Dart-Sparte',
    icon: '🎯',
    order: 50,
    enabled: true,
    Widget: DartWidget,
  },
  {
    id: 'briefing',
    title: 'Morgen-Briefing',
    icon: '☀️',
    order: 15,
    fullWidth: true,
    enabled: true,
    Widget: BriefingWidget,
  },

  // ── Platzhalter für zukünftige Module ─────────────────────────────
  // Zum Aktivieren: enabled auf true setzen und Widget/API befüllen.
  {
    id: 'health',
    title: 'Gesundheit',
    icon: '❤️',
    order: 60,
    enabled: false,
    Widget: HealthWidget,
  },
  {
    id: 'stocks',
    title: 'Aktien & Depot',
    icon: '📊',
    order: 70,
    enabled: false,
    Widget: StocksWidget,
  },
  {
    id: 'realestate',
    title: 'Immobilien',
    icon: '🏠',
    order: 80,
    enabled: false,
    Widget: RealEstateWidget,
  },
];
