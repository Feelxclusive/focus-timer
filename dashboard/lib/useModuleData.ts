'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type ModuleFetchState<T> = {
  data: T | null;
  /** true = Daten stammen aus dem Offline-Cache (letzter Sync) */
  stale: boolean;
  /** Zeitstempel des letzten erfolgreichen Syncs */
  updatedAt: string | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
};

/**
 * Gemeinsamer Daten-Hook für alle Widgets.
 * Erwartet API-Antworten im Format { data, stale, updatedAt } (siehe lib/cache.ts)
 * oder rohe Daten (dann stale=false).
 */
export function useModuleData<T>(url: string, refreshMs?: number): ModuleFetchState<T> {
  const [state, setState] = useState<Omit<ModuleFetchState<T>, 'reload'>>({
    data: null,
    stale: false,
    updatedAt: null,
    loading: true,
    error: null,
  });
  const [tick, setTick] = useState(0);
  const mounted = useRef(true);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    mounted.current = true;
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        const body = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setState((s) => ({ ...s, loading: false, error: body?.error ?? `HTTP ${res.status}` }));
          return;
        }
        const isEnvelope = body && typeof body === 'object' && 'data' in body && 'stale' in body;
        setState({
          data: isEnvelope ? (body.data as T) : (body as T),
          stale: isEnvelope ? Boolean(body.stale) : false,
          updatedAt: isEnvelope ? (body.updatedAt as string) : null,
          loading: false,
          error: null,
        });
      } catch (err) {
        if (!cancelled) {
          setState((s) => ({
            ...s,
            loading: false,
            error: err instanceof Error ? err.message : 'Netzwerkfehler',
          }));
        }
      }
    }

    setState((s) => ({ ...s, loading: s.data === null }));
    load();

    let interval: ReturnType<typeof setInterval> | undefined;
    if (refreshMs) interval = setInterval(load, refreshMs);
    return () => {
      cancelled = true;
      mounted.current = false;
      if (interval) clearInterval(interval);
    };
  }, [url, refreshMs, tick]);

  return { ...state, reload };
}
