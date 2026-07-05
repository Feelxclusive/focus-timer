import { NextResponse } from 'next/server';
import { getAuthUrl, isConfigured } from '@/modules/calendar/google';

export const dynamic = 'force-dynamic';

/** Startet den Google-OAuth-Flow (Redirect zur Google-Einwilligung). */
export async function GET() {
  if (!isConfigured()) {
    return NextResponse.json(
      { error: 'GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET fehlen in .env.local' },
      { status: 500 }
    );
  }
  return NextResponse.redirect(getAuthUrl());
}
