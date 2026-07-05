import { NextResponse } from 'next/server';
import { generateBriefing, getLastBriefing, isConfigured } from '@/modules/briefing/service';

export const dynamic = 'force-dynamic';

/** Letztes Briefing (aus lokalem Cache — offline verfügbar). */
export async function GET() {
  return NextResponse.json({
    configured: isConfigured(),
    briefing: getLastBriefing(),
  });
}

/** Neues Briefing generieren. */
export async function POST() {
  if (!isConfigured()) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY fehlt in .env.local' }, { status: 500 });
  }
  try {
    const briefing = await generateBriefing();
    return NextResponse.json({ configured: true, briefing });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Briefing fehlgeschlagen' },
      { status: 502 }
    );
  }
}
