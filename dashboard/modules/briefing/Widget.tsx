'use client';

import { useState } from 'react';
import { WidgetFrame } from '@/lib/WidgetFrame';
import { useModuleData } from '@/lib/useModuleData';
import type { Briefing } from './service';

type Payload = { configured: boolean; briefing: Briefing | null };

export function BriefingWidget() {
  const { data, loading, error, reload } = useModuleData<Payload>('/api/briefing');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  async function generate() {
    setGenerating(true);
    setGenError(null);
    try {
      const res = await fetch('/api/briefing', { method: 'POST' });
      const body = await res.json();
      if (!res.ok) {
        setGenError(body?.error ?? `HTTP ${res.status}`);
      } else {
        reload();
      }
    } catch {
      setGenError('Keine Verbindung — Briefing braucht Internet.');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <WidgetFrame
      icon="☀️"
      title="Morgen-Briefing"
      loading={loading}
      error={error}
      action={
        data?.configured ? (
          <button
            onClick={generate}
            disabled={generating}
            className="rounded-md bg-accent px-3 py-1 text-xs font-medium text-surface disabled:opacity-50"
          >
            {generating ? 'Generiere…' : data.briefing ? 'Neu generieren' : 'Briefing erstellen'}
          </button>
        ) : null
      }
    >
      {!data?.configured ? (
        <p className="text-sm text-ink-dim">
          Optional: <code>ANTHROPIC_API_KEY</code> in <code>.env.local</code> setzen, um das
          KI-Briefing zu aktivieren.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {genError && <p className="text-sm text-accent-bad">{genError}</p>}
          {data.briefing ? (
            <>
              <div className="whitespace-pre-wrap text-sm leading-relaxed">
                {data.briefing.text}
              </div>
              <p className="text-[11px] text-ink-dim">
                Generiert{' '}
                {new Date(data.briefing.generatedAt).toLocaleString('de-DE', {
                  day: '2-digit',
                  month: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </>
          ) : (
            !genError && (
              <p className="text-sm text-ink-dim">
                Fasst Kalender, Wetter und offene Aufgaben zu einem Tagesüberblick zusammen.
              </p>
            )
          )}
        </div>
      )}
    </WidgetFrame>
  );
}
