'use client';

import { WidgetFrame } from '@/lib/WidgetFrame';
import { useModuleData } from '@/lib/useModuleData';
import type { WeatherData } from './service';

export function WeatherWidget() {
  const { data, stale, updatedAt, loading, error } = useModuleData<WeatherData>(
    '/api/weather',
    15 * 60 * 1000
  );

  return (
    <WidgetFrame
      icon="🌤️"
      title="Wetter"
      stale={stale}
      updatedAt={updatedAt}
      loading={loading}
      error={error}
    >
      {data && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold">{data.current.temperature}°</span>
                <span className="text-sm text-ink-dim">
                  gefühlt {data.current.apparentTemperature}°
                </span>
              </div>
              <p className="text-sm text-ink-dim">
                {data.current.icon} {data.current.label} · Wind {data.current.windKmh} km/h
              </p>
            </div>
            <p className="text-right text-xs text-ink-dim max-w-[40%]">{data.location}</p>
          </div>
          <ul className="grid grid-cols-4 gap-2 text-center">
            {data.daily.map((d, i) => (
              <li key={d.date} className="rounded-lg bg-surface-overlay px-1 py-2">
                <p className="text-[11px] text-ink-dim">{i === 0 ? 'Heute' : d.weekday}</p>
                <p className="text-lg" title={d.label}>
                  {d.icon}
                </p>
                <p className="text-xs">
                  <span className="font-semibold">{d.max}°</span>
                  <span className="text-ink-dim"> {d.min}°</span>
                </p>
                {d.precipitationChance > 15 && (
                  <p className="text-[11px] text-accent">💧 {d.precipitationChance}%</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </WidgetFrame>
  );
}
