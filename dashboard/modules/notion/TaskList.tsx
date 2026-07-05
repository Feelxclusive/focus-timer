'use client';

import { useState } from 'react';
import type { NotionTask } from './service';

/**
 * Wiederverwendbare Aufgabenliste mit Checkbox-Toggle (Bonus).
 * Optimistisches UI: Haken sofort setzen, bei Fehler zurückrollen.
 */
export function TaskList({
  tasks,
  onChanged,
  maxOpen = 8,
}: {
  tasks: NotionTask[];
  onChanged?: () => void;
  maxOpen?: number;
}) {
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [showDone, setShowDone] = useState(false);

  const effective = tasks.map((t) => ({
    ...t,
    done: overrides[t.id] ?? t.done,
  }));
  const open = effective.filter((t) => !t.done).slice(0, maxOpen);
  const done = effective.filter((t) => t.done);

  async function toggle(task: NotionTask & { done: boolean }) {
    if (!task.checkboxProperty) return; // Status-basierte DBs: read-only
    const next = !task.done;
    setOverrides((o) => ({ ...o, [task.id]: next }));
    const res = await fetch('/api/notion/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageId: task.id, property: task.checkboxProperty, done: next }),
    });
    if (!res.ok) {
      setOverrides((o) => ({ ...o, [task.id]: task.done })); // Rollback
    } else {
      onChanged?.();
    }
  }

  if (effective.length === 0) {
    return <p className="text-sm text-ink-dim">Keine Aufgaben gefunden.</p>;
  }

  return (
    <div className="flex flex-col gap-1">
      {open.length === 0 && <p className="text-sm text-accent-good">Alles erledigt ✅</p>}
      <ul className="flex flex-col gap-1">
        {open.map((t) => (
          <li key={t.id}>
            <TaskRow task={t} onToggle={() => toggle(t)} />
          </li>
        ))}
      </ul>
      {done.length > 0 && (
        <button
          onClick={() => setShowDone((s) => !s)}
          className="self-start text-xs text-ink-dim hover:text-ink"
        >
          {showDone ? '▾' : '▸'} {done.length} erledigt
        </button>
      )}
      {showDone && (
        <ul className="flex flex-col gap-1 opacity-60">
          {done.map((t) => (
            <li key={t.id}>
              <TaskRow task={t} onToggle={() => toggle(t)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TaskRow({
  task,
  onToggle,
}: {
  task: NotionTask & { done: boolean };
  onToggle: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={task.done}
        onChange={onToggle}
        disabled={!task.checkboxProperty}
        className="h-4 w-4 shrink-0 accent-[#4f9cf9]"
        title={task.checkboxProperty ? undefined : 'Status-Property — nur in Notion änderbar'}
      />
      <span className={task.done ? 'line-through text-ink-dim' : ''}>{task.title}</span>
    </label>
  );
}
