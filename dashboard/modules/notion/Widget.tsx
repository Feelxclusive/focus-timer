'use client';

import { WidgetFrame } from '@/lib/WidgetFrame';
import { useModuleData } from '@/lib/useModuleData';
import { TaskList } from './TaskList';
import type { NotionTask } from './service';

type Payload = { tasks: NotionTask[]; setup?: 'unconfigured' | 'missing_db' };

/** Business-To-Dos aus Notion (UG-Gründung, Setter-Leads-Status). */
export function NotionBusinessWidget() {
  const { data, stale, updatedAt, loading, error, reload } = useModuleData<Payload>(
    '/api/notion/tasks?list=business',
    10 * 60 * 1000
  );

  return (
    <WidgetFrame
      icon="✅"
      title="Business-To-Dos"
      stale={stale}
      updatedAt={updatedAt}
      loading={loading}
      error={error}
    >
      {data?.setup === 'unconfigured' ? (
        <p className="text-sm text-ink-dim">
          <code>NOTION_TOKEN</code> in <code>.env.local</code> setzen (siehe README).
        </p>
      ) : data?.setup === 'missing_db' ? (
        <p className="text-sm text-ink-dim">
          <code>NOTION_BUSINESS_DB_ID</code> in <code>.env.local</code> setzen.
        </p>
      ) : (
        data && <TaskList tasks={data.tasks} onChanged={reload} />
      )}
    </WidgetFrame>
  );
}
