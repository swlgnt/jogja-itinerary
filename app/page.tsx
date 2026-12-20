import { getStorageMode, readTripState } from '@/lib/storage';
import { TripApp } from '@/components/TripApp';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const initialState = await readTripState();
  const initialStorageMode = getStorageMode();

  return (
    <TripApp
      initialState={initialState}
      initialStorageMode={initialStorageMode}
    />
  );
}
