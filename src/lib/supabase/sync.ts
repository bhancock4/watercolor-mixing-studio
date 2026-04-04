import type { MixDatum, PaintState } from '@/types/paint';
import { savePaintEnabledMap, saveMixData, loadMixData } from '@/lib/persistence';
import { fetchPaintPreferences, upsertPaintPreferences, fetchMixData, upsertMixData } from './database';

/**
 * Pull data from Supabase → update localStorage.
 * If Supabase has no data yet (first login), push localStorage up instead.
 * Returns the authoritative data to load into the store.
 */
export async function syncDown(userId: string, currentPaints: PaintState[]) {
  const [remotePaintPrefs, remoteMixData] = await Promise.all([
    fetchPaintPreferences(userId),
    fetchMixData(userId),
  ]);

  // If Supabase is empty, push localStorage data up (first-time migration)
  if (!remotePaintPrefs && !remoteMixData) {
    await syncUp(userId, currentPaints, loadMixData());
    return { paintEnabledMap: null, mixData: null }; // keep current store state
  }

  // Supabase has data — it's the source of truth
  if (remotePaintPrefs) {
    // Save to localStorage as cache
    const fakePaints = Object.entries(remotePaintPrefs).map(([name, enabled]) => ({
      name,
      enabled,
    })) as PaintState[];
    savePaintEnabledMap(fakePaints);
  }

  if (remoteMixData) {
    saveMixData(remoteMixData);
  }

  return {
    paintEnabledMap: remotePaintPrefs,
    mixData: remoteMixData,
  };
}

/** Push current localStorage data up to Supabase */
export async function syncUp(userId: string, paints: PaintState[], mixData: Record<string, MixDatum>) {
  const enabledMap: Record<string, boolean> = {};
  paints.forEach((p) => (enabledMap[p.name] = p.enabled));

  await Promise.all([
    upsertPaintPreferences(userId, enabledMap),
    upsertMixData(userId, mixData),
  ]);
}

/** Debounced sync helper — call on store changes while authenticated */
let syncTimer: ReturnType<typeof setTimeout> | null = null;

export function debouncedSyncUp(userId: string, paints: PaintState[], mixData: Record<string, MixDatum>) {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncUp(userId, paints, mixData);
  }, 1000);
}
