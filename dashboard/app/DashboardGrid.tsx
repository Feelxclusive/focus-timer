'use client';

import { modules } from '@/modules.config';

/**
 * Rendert alle registrierten, aktivierten Module in Reihenfolge.
 * Neue Module erscheinen automatisch — hier muss nichts geändert werden.
 */
export function DashboardGrid() {
  const active = modules.filter((m) => m.enabled).sort((a, b) => a.order - b.order);
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {active.map((m) => (
        <div key={m.id} className={m.fullWidth ? 'md:col-span-2' : undefined}>
          <m.Widget />
        </div>
      ))}
    </div>
  );
}
