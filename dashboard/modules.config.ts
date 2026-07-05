import type { ModuleDefinition } from '@/lib/module-types';
import { WeatherWidget } from '@/modules/weather/Widget';
import { CalendarWidget } from '@/modules/calendar/Widget';
import { NotionBusinessWidget } from '@/modules/notion/Widget';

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
];
