import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'fzhab-hub',
    domain: 'https://fzhab.online',
    timestamp: new Date().toISOString(),
  });
}
