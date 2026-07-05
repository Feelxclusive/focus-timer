import { NextRequest, NextResponse } from 'next/server';
import { getNotes, saveNotes } from '@/modules/dart/service';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getNotes());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (typeof body.text !== 'string') {
    return NextResponse.json({ error: 'text erforderlich' }, { status: 400 });
  }
  saveNotes(body.text.slice(0, 20000));
  return NextResponse.json(getNotes());
}
