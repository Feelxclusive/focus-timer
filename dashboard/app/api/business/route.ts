import { NextRequest, NextResponse } from 'next/server';
import { getBusinessData, upsertEntry, currentMonthKey } from '@/modules/business/service';

export const dynamic = 'force-dynamic';

/** Lokale Daten — funktioniert komplett offline. */
export async function GET() {
  return NextResponse.json({ data: getBusinessData(), stale: false, updatedAt: null });
}

/** POST { month?: 'YYYY-MM', actual: number, goal?: number } */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const month = typeof body.month === 'string' ? body.month : currentMonthKey();
    const actual = Number(body.actual);
    const goal = body.goal !== undefined ? Number(body.goal) : undefined;
    if (!Number.isFinite(actual) || actual < 0) {
      return NextResponse.json({ error: 'actual muss eine Zahl ≥ 0 sein' }, { status: 400 });
    }
    if (goal !== undefined && (!Number.isFinite(goal) || goal <= 0)) {
      return NextResponse.json({ error: 'goal muss eine Zahl > 0 sein' }, { status: 400 });
    }
    upsertEntry(month, actual, goal);
    return NextResponse.json({ data: getBusinessData(), stale: false, updatedAt: null });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Speichern fehlgeschlagen' },
      { status: 400 }
    );
  }
}
