'use client';

import { useState } from 'react';
import { WidgetFrame } from '@/lib/WidgetFrame';
import { useModuleData } from '@/lib/useModuleData';
import { MonthlyBars } from './MonthlyBars';
import type { BusinessData } from './service';

const euro = (v: number) =>
  v.toLocaleString('de-DE', { maximumFractionDigits: 0 }) + ' €';

export function BusinessWidget() {
  const { data, loading, error, reload } = useModuleData<BusinessData>('/api/business');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actualInput, setActualInput] = useState('');
  const [goalInput, setGoalInput] = useState('');

  const cur = data?.currentMonth;
  const pct = cur && cur.goal > 0 ? Math.min(100, Math.round((cur.actual / cur.goal) * 100)) : 0;
  const rawPct = cur && cur.goal > 0 ? Math.round((cur.actual / cur.goal) * 100) : 0;

  async function save() {
    if (!cur) return;
    setSaving(true);
    await fetch('/api/business', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        month: cur.month,
        actual: Number(actualInput.replace(',', '.')),
        goal: goalInput ? Number(goalInput.replace(',', '.')) : undefined,
      }),
    });
    setSaving(false);
    setEditing(false);
    reload();
  }

  return (
    <WidgetFrame
      icon="📈"
      title="Setter-Business"
      loading={loading}
      error={error}
      action={
        !editing && cur ? (
          <button
            onClick={() => {
              setActualInput(String(cur.actual || ''));
              setGoalInput(String(cur.goal));
              setEditing(true);
            }}
            className="rounded-md border border-line px-2 py-0.5 text-xs text-ink-dim hover:text-ink"
          >
            Eintragen
          </button>
        ) : null
      }
    >
      {cur && (
        <div className="flex flex-col gap-3">
          <div>
            <div className="mb-1 flex items-baseline justify-between text-sm">
              <span className="font-semibold">
                {euro(cur.actual)} <span className="text-ink-dim">/ {euro(cur.goal)} netto</span>
              </span>
              <span className={rawPct >= 100 ? 'text-accent-good font-semibold' : 'text-ink-dim'}>
                {rawPct} %
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-surface-overlay" role="progressbar"
              aria-valuenow={rawPct} aria-valuemin={0} aria-valuemax={100}
              aria-label="Monatsziel-Fortschritt">
              <div
                className={`h-full rounded-full transition-all ${
                  rawPct >= 100 ? 'bg-accent-good' : 'bg-accent'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {editing && (
            <div className="flex flex-wrap items-end gap-2 rounded-lg bg-surface-overlay p-3">
              <label className="flex flex-col text-xs text-ink-dim">
                Ist-Umsatz (€)
                <input
                  value={actualInput}
                  onChange={(e) => setActualInput(e.target.value)}
                  inputMode="decimal"
                  className="mt-1 w-28 rounded-md border border-line bg-surface px-2 py-1 text-sm text-ink"
                  autoFocus
                />
              </label>
              <label className="flex flex-col text-xs text-ink-dim">
                Ziel (€)
                <input
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  inputMode="decimal"
                  className="mt-1 w-24 rounded-md border border-line bg-surface px-2 py-1 text-sm text-ink"
                />
              </label>
              <button
                onClick={save}
                disabled={saving}
                className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-surface disabled:opacity-50"
              >
                {saving ? 'Speichere…' : 'Speichern'}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="px-2 py-1.5 text-sm text-ink-dim hover:text-ink"
              >
                Abbrechen
              </button>
            </div>
          )}

          {data && data.history.length > 1 && (
            <div>
              <p className="mb-1 text-xs text-ink-dim">
                Letzte Monate <span className="text-ink-faint">(gestrichelt = Ziel)</span>
              </p>
              <MonthlyBars history={data.history} />
            </div>
          )}
        </div>
      )}
    </WidgetFrame>
  );
}
