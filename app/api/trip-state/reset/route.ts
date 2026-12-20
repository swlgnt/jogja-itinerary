import { NextResponse } from 'next/server';
import { getStorageMode, resetTripState } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
};

export async function POST() {
  try {
    const state = await resetTripState();
    return NextResponse.json(
      { state, storageMode: getStorageMode() },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('POST /api/trip-state/reset failed:', error);
    return NextResponse.json(
      { error: 'Gagal mengembalikan pilihan ke default.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
