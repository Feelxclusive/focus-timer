import { NextRequest, NextResponse } from 'next/server';
import { exchangeCode } from '@/modules/calendar/google';

export const dynamic = 'force-dynamic';

/** OAuth-Callback: Code gegen Tokens tauschen (Tokens landen in der lokalen SQLite-DB). */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const error = req.nextUrl.searchParams.get('error');
  const home = new URL('/', req.nextUrl.origin);

  if (error || !code) {
    home.searchParams.set('calendar_error', error ?? 'missing_code');
    return NextResponse.redirect(home);
  }

  try {
    await exchangeCode(code);
  } catch (err) {
    home.searchParams.set('calendar_error', 'token_exchange_failed');
  }
  return NextResponse.redirect(home);
}
