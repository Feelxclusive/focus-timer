import { NextResponse } from 'next/server';
import { liveWithFallback } from '@/lib/cache';
import { fetchWeather } from '@/modules/weather/service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await liveWithFallback('weather', fetchWeather);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: 'Wetterdaten nicht verfügbar (offline, kein Cache vorhanden)' },
      { status: 503 }
    );
  }
}
