import { NextRequest, NextResponse } from 'next/server';
import { liveWithFallback } from '@/lib/cache';
import { databaseIdFor, fetchTasks, isConfigured } from '@/modules/notion/service';

export const dynamic = 'force-dynamic';

/** GET /api/notion/tasks?list=dart|business */
export async function GET(req: NextRequest) {
  const list = req.nextUrl.searchParams.get('list') === 'dart' ? 'dart' : 'business';

  if (!isConfigured()) {
    return NextResponse.json({ data: { tasks: [], setup: 'unconfigured' }, stale: false, updatedAt: null });
  }
  const dbId = databaseIdFor(list);
  if (!dbId) {
    return NextResponse.json({ data: { tasks: [], setup: 'missing_db' }, stale: false, updatedAt: null });
  }

  try {
    const result = await liveWithFallback(`notion:${list}`, async () => ({
      tasks: await fetchTasks(dbId),
    }));
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: 'Notion nicht erreichbar (offline, kein Cache vorhanden)' },
      { status: 503 }
    );
  }
}
