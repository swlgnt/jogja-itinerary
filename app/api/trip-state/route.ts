import { NextResponse } from 'next/server';
import { getStorageMode, patchTripState, readTripState } from '@/lib/storage';
import type { TripStatePatch } from '@/lib/types';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
};

export async function GET() {
  try {
    const state = await readTripState();
    return NextResponse.json(
      { state, storageMode: getStorageMode() },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('GET /api/trip-state failed:', error);
    return NextResponse.json(
      { error: 'Gagal memuat data perjalanan dari server.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Format data tidak valid.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json(
      { error: 'Permintaan perubahan harus berupa objek JSON.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const state = await patchTripState(body as TripStatePatch);
    return NextResponse.json(
      { state, storageMode: getStorageMode() },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('PATCH /api/trip-state failed:', error);
    return NextResponse.json(
      { error: 'Gagal menyimpan perubahan ke server.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
