import { create } from 'zustand';
import type { MixDatum, PaintState } from '@/types/paint';
import { ALL_PAINTS } from '@/data/paints';
import { VALIDATED_PAIRS } from '@/data/validatedMixes';
import {
  loadPaintEnabledMap,
  savePaintEnabledMap,
  loadMixData,
  saveMixData,
} from '@/lib/persistence';

function buildInitialPaintState(): PaintState[] {
  const paints = ALL_PAINTS.map((p) => ({ ...p, enabled: p.owned }));
  const saved = loadPaintEnabledMap();
  if (saved) {
    paints.forEach((p) => {
      if (saved[p.name] !== undefined) p.enabled = saved[p.name];
    });
  }
  return paints;
}

function buildValidatedSet(paints: PaintState[], mixData: Record<string, MixDatum>): Set<string> {
  const set = new Set<string>();
  const nameToIdx = (n: string) => paints.findIndex((p) => p.name === n);
  VALIDATED_PAIRS.forEach(([a, b]) => {
    const ai = nameToIdx(a);
    const bi = nameToIdx(b);
    if (ai >= 0 && bi >= 0) {
      set.add(`${ai}-${bi}`);
      set.add(`${bi}-${ai}`);
    }
  });
  Object.entries(mixData).forEach(([key, data]) => {
    if (data.validated) {
      const [a, b] = key.split('-').map(Number);
      set.add(`${a}-${b}`);
      set.add(`${b}-${a}`);
    }
  });
  return set;
}

interface GamutState {
  rotationDeg: number;
  flipH: boolean;
  flipV: boolean;
}

export interface WatercolorStore {
  // Paint collection
  paintState: PaintState[];
  togglePaint: (index: number) => void;
  setAllEnabled: (enabled: boolean) => void;
  setOwnedOnly: () => void;

  // Selection — unified: click paints to add/remove
  selection: number[];
  blendWeights: number[]; // parallel to selection, normalized weights
  toggleSelection: (index: number) => void;
  clearSelection: () => void;
  setBlendWeights: (weights: number[]) => void;
  // Convenience for matrix clicks (selects exactly two)
  selectCell: (a: number, b: number) => void;

  // Mix data
  mixData: Record<string, MixDatum>;
  setRatio: (key: string, ratio: number) => void;
  toggleValidated: (key: string) => void;
  setNote: (key: string, note: string) => void;

  // Validated set (derived, cached)
  validatedSet: Set<string>;

  // Gamut orientation
  gamut: GamutState;
  setRotation: (deg: number) => void;
  toggleFlipH: () => void;
  toggleFlipV: () => void;
  resetGamut: () => void;

  // Derived helpers
  getEnabledIndices: () => number[];
}

export const useWatercolorStore = create<WatercolorStore>((set, get) => {
  const initialMixData = loadMixData();
  const initialPaintState = buildInitialPaintState();

  return {
    paintState: initialPaintState,

    togglePaint: (index) =>
      set((state) => {
        const paints = [...state.paintState];
        paints[index] = { ...paints[index], enabled: !paints[index].enabled };
        savePaintEnabledMap(paints);
        // Remove from selection if disabled
        if (!paints[index].enabled) {
          const pos = state.selection.indexOf(index);
          if (pos >= 0) {
            const newSel = state.selection.filter((i) => i !== index);
            const newWeights = state.blendWeights.filter((_, i) => i !== pos);
            return { paintState: paints, selection: newSel, blendWeights: newWeights };
          }
        }
        return { paintState: paints };
      }),

    setAllEnabled: (enabled) =>
      set((state) => {
        const paints = state.paintState.map((p) => ({ ...p, enabled }));
        savePaintEnabledMap(paints);
        return { paintState: paints, selection: enabled ? state.selection : [] };
      }),

    setOwnedOnly: () =>
      set((state) => {
        const paints = state.paintState.map((p) => ({ ...p, enabled: p.owned }));
        savePaintEnabledMap(paints);
        const enabledSet = new Set(paints.flatMap((p, i) => (p.enabled ? [i] : [])));
        return {
          paintState: paints,
          selection: state.selection.filter((i) => enabledSet.has(i)),
        };
      }),

    selection: [],
    blendWeights: [],

    toggleSelection: (index) =>
      set((state) => {
        const pos = state.selection.indexOf(index);
        if (pos >= 0) {
          // Deselect — remove from both arrays
          const newSel = state.selection.filter((i) => i !== index);
          const newWeights = state.blendWeights.filter((_, i) => i !== pos);
          return { selection: newSel, blendWeights: newWeights.length > 0 ? newWeights : newSel.map(() => 1) };
        }
        // Add to selection with equal weight
        const newSel = [...state.selection, index];
        return { selection: newSel, blendWeights: newSel.map(() => 1) };
      }),

    clearSelection: () => set({ selection: [], blendWeights: [] }),

    setBlendWeights: (weights) => {
      // Normalize to 0-100 scale so sliders work
      const total = weights.reduce((a, b) => a + b, 0) || 1;
      const normalized = weights.map((w) => Math.max(1, Math.round((w / total) * 100)));
      set({ blendWeights: normalized });
    },

    selectCell: (a, b) => set({ selection: [a, b], blendWeights: [1, 1] }),

    mixData: initialMixData,
    validatedSet: buildValidatedSet(initialPaintState, initialMixData),

    setRatio: (key, ratio) =>
      set((state) => {
        const mixData = { ...state.mixData, [key]: { ...state.mixData[key], ratio } };
        saveMixData(mixData);
        return { mixData };
      }),

    toggleValidated: (key) =>
      set((state) => {
        const current = state.mixData[key]?.validated ?? false;
        const mixData = {
          ...state.mixData,
          [key]: { ...state.mixData[key], validated: !current },
        };
        saveMixData(mixData);
        return {
          mixData,
          validatedSet: buildValidatedSet(state.paintState, mixData),
        };
      }),

    setNote: (key, note) =>
      set((state) => {
        const mixData = { ...state.mixData, [key]: { ...state.mixData[key], note } };
        saveMixData(mixData);
        return { mixData };
      }),

    gamut: { rotationDeg: 128, flipH: true, flipV: false },

    setRotation: (deg) =>
      set((state) => ({ gamut: { ...state.gamut, rotationDeg: deg } })),

    toggleFlipH: () =>
      set((state) => ({ gamut: { ...state.gamut, flipH: !state.gamut.flipH } })),

    toggleFlipV: () =>
      set((state) => ({ gamut: { ...state.gamut, flipV: !state.gamut.flipV } })),

    resetGamut: () =>
      set({ gamut: { rotationDeg: 128, flipH: true, flipV: false } }),

    getEnabledIndices: () =>
      get()
        .paintState.map((p, i) => (p.enabled ? i : -1))
        .filter((i) => i >= 0),
  };
});
