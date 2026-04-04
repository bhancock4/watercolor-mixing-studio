import { create } from 'zustand';
import type { MixDatum, PaintState } from '@/types/paint';
import { ALL_PAINTS } from '@/data/paints';
import { VALIDATED_PAIRS } from '@/data/validatedMixes';
import type { Paint } from '@/types/paint';
import {
  loadPaintEnabledMap,
  savePaintEnabledMap,
  loadMixData,
  saveMixData,
  loadCustomPaints,
  saveCustomPaints,
} from '@/lib/persistence';
import { getMixKey } from '@/lib/colorMath';

function buildInitialPaintState(): PaintState[] {
  const saved = loadPaintEnabledMap();
  const customPaints = loadCustomPaints();
  const allPaints = [...ALL_PAINTS, ...customPaints];
  const paints = allPaints.map((p) => ({ ...p, enabled: saved ? (saved[p.name] ?? false) : false }));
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

  // Water dilution (0 = full strength, 100 = pure paper)
  waterRatio: number;
  setWaterRatio: (ratio: number) => void;

  // Gamut orientation
  gamut: GamutState;
  setRotation: (deg: number) => void;
  toggleFlipH: () => void;
  toggleFlipV: () => void;
  resetGamut: () => void;

  // Custom paints
  addCustomPaint: (paint: Paint) => void;
  removeCustomPaint: (name: string) => void;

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
      // Sync to mixData ratio for 2-paint case so RatioControl stays in sync
      const state = get();
      if (state.selection.length === 2 && normalized.length === 2) {
        const key = getMixKey(state.selection[0], state.selection[1]);
        const ratio = Math.round((normalized[1] / (normalized[0] + normalized[1])) * 100);
        const mixData = { ...state.mixData, [key]: { ...state.mixData[key], ratio } };
        saveMixData(mixData);
        set({ blendWeights: normalized, mixData });
      } else {
        set({ blendWeights: normalized });
      }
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

    waterRatio: 0,
    setWaterRatio: (ratio) => set({ waterRatio: ratio }),

    gamut: { rotationDeg: 128, flipH: true, flipV: false },

    setRotation: (deg) =>
      set((state) => ({ gamut: { ...state.gamut, rotationDeg: deg } })),

    toggleFlipH: () =>
      set((state) => ({ gamut: { ...state.gamut, flipH: !state.gamut.flipH } })),

    toggleFlipV: () =>
      set((state) => ({ gamut: { ...state.gamut, flipV: !state.gamut.flipV } })),

    resetGamut: () =>
      set({ gamut: { rotationDeg: 128, flipH: true, flipV: false } }),

    addCustomPaint: (paint) =>
      set((state) => {
        const custom = loadCustomPaints();
        custom.push(paint);
        saveCustomPaints(custom);
        const newPaint: PaintState = { ...paint, enabled: true };
        const paints = [...state.paintState, newPaint];
        savePaintEnabledMap(paints);
        return { paintState: paints };
      }),

    removeCustomPaint: (name) =>
      set((state) => {
        const custom = loadCustomPaints().filter((p) => p.name !== name);
        saveCustomPaints(custom);
        const idx = state.paintState.findIndex((p) => p.name === name);
        if (idx < 0) return {};
        const paints = state.paintState.filter((_, i) => i !== idx);
        const selection = state.selection.filter((i) => i !== idx).map((i) => i > idx ? i - 1 : i);
        savePaintEnabledMap(paints);
        return { paintState: paints, selection };
      }),

    getEnabledIndices: () =>
      get()
        .paintState.map((p, i) => (p.enabled ? i : -1))
        .filter((i) => i >= 0),
  };
});
