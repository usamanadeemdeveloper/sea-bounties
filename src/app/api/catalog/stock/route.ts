import { NextResponse } from 'next/server';
import { fetchLiveCatalogStock } from '@/features/catalog/services/catalogStock.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const payload = await fetchLiveCatalogStock();
    return NextResponse.json(payload, {
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
  } catch {
    return NextResponse.json(
      { ok: false, code: 'DATABASE_ERROR', message: 'Could not load live stock.' },
      { status: 503, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }
}
