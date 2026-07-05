import { NextRequest, NextResponse } from 'next/server';
import { isConfigured, toggleTask } from '@/modules/notion/service';

export const dynamic = 'force-dynamic';

/** POST /api/notion/toggle — Bonus: Checkbox in Notion umschalten. */
export async function POST(req: NextRequest) {
  if (!isConfigured()) {
    return NextResponse.json({ error: 'NOTION_TOKEN fehlt' }, { status: 500 });
  }
  const { pageId, property, done } = await req.json();
  if (!pageId || !property || typeof done !== 'boolean') {
    return NextResponse.json({ error: 'pageId, property, done erforderlich' }, { status: 400 });
  }
  try {
    await toggleTask(pageId, property, done);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: 'Toggle fehlgeschlagen (offline?) — Änderung nicht gespeichert' },
      { status: 502 }
    );
  }
}
