'use client';

import { useEffect, useRef, useState } from 'react';
import { WidgetFrame } from '@/lib/WidgetFrame';
import { useModuleData } from '@/lib/useModuleData';
import { TaskList } from '@/modules/notion/TaskList';
import type { NotionTask } from '@/modules/notion/service';

type ChecklistPayload = { tasks: NotionTask[]; setup?: 'unconfigured' | 'missing_db' };

/**
 * Dart-Sparte TuS Mulmshorn:
 * - Ausrüstungs-Checkliste (3 Bahnen) aus Notion
 * - Freitext für nächste Schritte / Meilensteine (lokal, offline-fähig)
 */
export function DartWidget() {
  const checklist = useModuleData<ChecklistPayload>('/api/notion/tasks?list=dart', 15 * 60 * 1000);
  const notes = useModuleData<{ text: string; updatedAt: string | null }>('/api/dart/notes');

  const [text, setText] = useState('');
  const [status, setStatus] = useState<'idle' | 'dirty' | 'saving' | 'saved'>('idle');
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current && notes.data) {
      setText(notes.data.text);
      initialized.current = true;
    }
  }, [notes.data]);

  async function save() {
    setStatus('saving');
    const res = await fetch('/api/dart/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    setStatus(res.ok ? 'saved' : 'dirty');
    if (res.ok) setTimeout(() => setStatus('idle'), 2000);
  }

  const openCount = checklist.data?.tasks.filter((t) => !t.done).length ?? 0;
  const totalCount = checklist.data?.tasks.length ?? 0;

  return (
    <WidgetFrame
      icon="🎯"
      title="Dart-Sparte · TuS Mulmshorn"
      stale={checklist.stale}
      updatedAt={checklist.updatedAt}
      loading={checklist.loading && notes.loading}
      error={null}
    >
      <div className="flex flex-col gap-3">
        <div>
          <h3 className="mb-1 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-dim">
            <span>Ausrüstung / 3 Bahnen</span>
            {totalCount > 0 && (
              <span className="normal-case tracking-normal">
                {totalCount - openCount}/{totalCount}
              </span>
            )}
          </h3>
          {checklist.error ? (
            <p className="text-sm text-accent-bad">{checklist.error}</p>
          ) : checklist.data?.setup === 'unconfigured' ? (
            <p className="text-sm text-ink-dim">
              <code>NOTION_TOKEN</code> in <code>.env.local</code> setzen.
            </p>
          ) : checklist.data?.setup === 'missing_db' ? (
            <p className="text-sm text-ink-dim">
              <code>NOTION_DART_DB_ID</code> in <code>.env.local</code> setzen.
            </p>
          ) : checklist.data ? (
            <TaskList tasks={checklist.data.tasks} onChanged={checklist.reload} maxOpen={6} />
          ) : (
            <p className="text-sm text-ink-dim animate-pulse">Lade…</p>
          )}
        </div>

        <div>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink-dim">
            Nächste Schritte / Meilensteine
          </h3>
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setStatus('dirty');
            }}
            rows={4}
            placeholder="z.B. Bahn 3 Beleuchtung montieren, Termin mit Vorstand…"
            className="w-full resize-y rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
          />
          <div className="mt-1 flex items-center justify-between">
            <span className="text-[11px] text-ink-dim">
              {status === 'saved'
                ? 'Gespeichert ✓'
                : notes.data?.updatedAt
                ? `Stand ${new Date(notes.data.updatedAt).toLocaleString('de-DE', {
                    day: '2-digit',
                    month: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : ''}
            </span>
            <button
              onClick={save}
              disabled={status !== 'dirty'}
              className="rounded-md bg-accent px-3 py-1 text-xs font-medium text-surface disabled:opacity-40"
            >
              {status === 'saving' ? 'Speichere…' : 'Speichern'}
            </button>
          </div>
        </div>
      </div>
    </WidgetFrame>
  );
}
