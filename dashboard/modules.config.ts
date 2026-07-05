import type { ModuleDefinition } from '@/lib/module-types';
import { WeatherWidget } from '@/modules/weather/Widget';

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
];
