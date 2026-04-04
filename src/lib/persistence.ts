import type { MixDatum, Paint, PaintState } from '@/types/paint';

const PAINT_STATE_KEY = 'wc-paint-state-v3';
const MIX_DATA_KEY = 'wc-mix-v3';

/** Load paint enabled states from localStorage (keyed by name) */
export function loadPaintEnabledMap(): Record<string, boolean> | null {
  try {
    const saved = localStorage.getItem(PAINT_STATE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // corrupt data
  }
  return null;
}

/** Save paint enabled states to localStorage */
export function savePaintEnabledMap(paints: PaintState[]): void {
  const map: Record<string, boolean> = {};
  paints.forEach((p) => (map[p.name] = p.enabled));
  try {
    localStorage.setItem(PAINT_STATE_KEY, JSON.stringify(map));
  } catch {
    // storage full
  }
}

/** Load mix data from localStorage */
export function loadMixData(): Record<string, MixDatum> {
  try {
    const s = localStorage.getItem(MIX_DATA_KEY);
    if (s) return JSON.parse(s);
  } catch {
    // corrupt data
  }
  return {};
}

/** Save mix data to localStorage */
export function saveMixData(data: Record<string, MixDatum>): void {
  try {
    localStorage.setItem(MIX_DATA_KEY, JSON.stringify(data));
  } catch {
    // storage full
  }
}

const CUSTOM_PAINTS_KEY = 'wc-custom-paints-v1';

/** Load user-added custom paints */
export function loadCustomPaints(): Paint[] {
  try {
    const s = localStorage.getItem(CUSTOM_PAINTS_KEY);
    if (s) return JSON.parse(s);
  } catch {
    // corrupt data
  }
  return [];
}

/** Save user-added custom paints */
export function saveCustomPaints(paints: Paint[]): void {
  try {
    localStorage.setItem(CUSTOM_PAINTS_KEY, JSON.stringify(paints));
  } catch {
    // storage full
  }
}
