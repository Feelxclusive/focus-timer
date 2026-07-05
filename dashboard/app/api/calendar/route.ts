import { NextResponse } from 'next/server';
import { liveWithFallback } from '@/lib/cache';
import { fetchEvents, isConfigured, isConnected } from '@/modules/calendar/google';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isConfigured()) {
    return NextResponse.json({ data: { events: [], setup: 'unconfigured' }, stale: false, updatedAt: null });
  }
  if (!isConnected()) {
    return NextResponse.json({ data: { events: [], setup: 'disconnected' }, stale: false, updatedAt: null });
  }
  try {
    const result = await liveWithFallback('calendar', fetchEvents);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: 'Kalender nicht erreichbar (offline, kein Cache vorhanden)' },
      { status: 503 }
    );
  }
}
