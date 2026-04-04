import { create } from 'zustand';
import type { CustomColor, Painting, PaletteItem, PaletteWithItems, ResolvedPaletteItem } from '@/types/library';
import { ALL_PAINTS } from '@/data/paints';
import * as db from '@/lib/supabase/database';
import { uploadPaintingImage, getPaintingImageUrl, deletePaintingImage } from '@/lib/supabase/storage';

interface ColorLibraryState {
  colors: CustomColor[];
  palettes: PaletteWithItems[];
  paintings: Painting[];
  loading: boolean;

  // Color library actions
  loadLibrary: (userId: string) => Promise<void>;
  clearLibrary: () => void;
  saveColor: (params: {
    user_id: string;
    name: string;
    hex: string;
    paint_indices: number[];
    ratios: number[];
    water_ratio?: number;
    note?: string;
  }) => Promise<CustomColor | null>;
  updateColor: (id: string, updates: { name?: string; note?: string | null }) => Promise<void>;
  deleteColor: (id: string) => Promise<void>;

  // Palette actions
  createPalette: (params: { user_id: string; name: string; description?: string }) => Promise<PaletteWithItems | null>;
  updatePalette: (id: string, updates: { name?: string; description?: string | null }) => Promise<void>;
  deletePalette: (id: string) => Promise<void>;
  addPaletteItem: (paletteId: string, item: { custom_color_id?: string; paint_index?: number }) => Promise<void>;
  removePaletteItem: (paletteId: string, itemId: string) => Promise<void>;
  movePaletteItem: (paletteId: string, fromIndex: number, toIndex: number) => Promise<void>;

  // Painting actions
  uploadPainting: (userId: string, file: File, title: string, paletteId?: string | null) => Promise<Painting | null>;
  updatePaintingInfo: (id: string, updates: { title?: string; palette_id?: string | null }) => Promise<void>;
  deletePaintingFull: (id: string) => Promise<void>;

  // Save color modal state
  showSaveModal: boolean;
  openSaveModal: () => void;
  closeSaveModal: () => void;

  // Upload painting modal state
  showUploadModal: boolean;
  uploadModalPaletteId: string | null;
  openUploadModal: (paletteId?: string | null) => void;
  closeUploadModal: () => void;
}

function resolveItem(item: PaletteItem, colors: CustomColor[]): ResolvedPaletteItem {
  if (item.custom_color_id) {
    const color = colors.find((c) => c.id === item.custom_color_id);
    return { ...item, name: color?.name ?? 'Unknown', hex: color?.hex ?? '#888' };
  }
  if (item.paint_index != null) {
    const paint = ALL_PAINTS[item.paint_index];
    return { ...item, name: paint?.name ?? 'Unknown', hex: paint?.hex ?? '#888' };
  }
  return { ...item, name: 'Unknown', hex: '#888' };
}

export const useColorLibrary = create<ColorLibraryState>((set, get) => ({
  colors: [],
  palettes: [],
  paintings: [],
  loading: false,
  showSaveModal: false,
  showUploadModal: false,
  uploadModalPaletteId: null,

  openSaveModal: () => set({ showSaveModal: true }),
  closeSaveModal: () => set({ showSaveModal: false }),
  openUploadModal: (paletteId) => set({ showUploadModal: true, uploadModalPaletteId: paletteId ?? null }),
  closeUploadModal: () => set({ showUploadModal: false, uploadModalPaletteId: null }),

  loadLibrary: async (userId) => {
    set({ loading: true });
    const [colors, palettes, paintings] = await Promise.all([
      db.fetchCustomColors(userId),
      db.fetchPalettes(userId),
      db.fetchPaintings(userId),
    ]);

    // Load items for all palettes
    const palettesWithItems: PaletteWithItems[] = await Promise.all(
      palettes.map(async (p) => {
        const items = await db.fetchPaletteItems(p.id);
        return { ...p, items: items.map((i) => resolveItem(i, colors)) };
      }),
    );

    // Resolve image URLs for paintings
    const paintingsWithUrls = await Promise.all(
      paintings.map(async (p) => {
        const url = await getPaintingImageUrl(p.image_path);
        return { ...p, image_url: url ?? undefined };
      }),
    );

    set({ colors, palettes: palettesWithItems, paintings: paintingsWithUrls, loading: false });
  },

  clearLibrary: () => set({ colors: [], palettes: [], paintings: [], loading: false }),

  saveColor: async (params) => {
    const color = await db.createCustomColor(params);
    if (color) {
      set((s) => ({ colors: [color, ...s.colors] }));
    }
    return color;
  },

  updateColor: async (id, updates) => {
    await db.updateCustomColor(id, updates);
    set((s) => ({
      colors: s.colors.map((c) => (c.id === id ? { ...c, ...updates, updated_at: new Date().toISOString() } : c)),
    }));
  },

  deleteColor: async (id) => {
    await db.deleteCustomColor(id);
    set((s) => ({
      colors: s.colors.filter((c) => c.id !== id),
      // Also remove from any palettes
      palettes: s.palettes.map((p) => ({
        ...p,
        items: p.items.filter((i) => i.custom_color_id !== id),
      })),
    }));
  },

  createPalette: async (params) => {
    const palette = await db.createPalette(params);
    if (!palette) return null;
    const withItems: PaletteWithItems = { ...palette, items: [] };
    set((s) => ({ palettes: [withItems, ...s.palettes] }));
    return withItems;
  },

  updatePalette: async (id, updates) => {
    await db.updatePalette(id, updates);
    set((s) => ({
      palettes: s.palettes.map((p) =>
        p.id === id ? { ...p, ...updates, updated_at: new Date().toISOString() } : p,
      ),
    }));
  },

  deletePalette: async (id) => {
    await db.deletePalette(id);
    set((s) => ({ palettes: s.palettes.filter((p) => p.id !== id) }));
  },

  addPaletteItem: async (paletteId, item) => {
    const palette = get().palettes.find((p) => p.id === paletteId);
    if (!palette) return;
    const sortOrder = palette.items.length;
    const newItem = await db.addPaletteItem({
      palette_id: paletteId,
      custom_color_id: item.custom_color_id,
      paint_index: item.paint_index,
      sort_order: sortOrder,
    });
    if (!newItem) return;
    const resolved = resolveItem(newItem, get().colors);
    set((s) => ({
      palettes: s.palettes.map((p) =>
        p.id === paletteId ? { ...p, items: [...p.items, resolved] } : p,
      ),
    }));
  },

  removePaletteItem: async (paletteId, itemId) => {
    await db.removePaletteItem(itemId);
    set((s) => ({
      palettes: s.palettes.map((p) =>
        p.id === paletteId ? { ...p, items: p.items.filter((i) => i.id !== itemId) } : p,
      ),
    }));
  },

  movePaletteItem: async (paletteId, fromIndex, toIndex) => {
    set((s) => {
      const palettes = s.palettes.map((p) => {
        if (p.id !== paletteId) return p;
        const items = [...p.items];
        const [moved] = items.splice(fromIndex, 1);
        items.splice(toIndex, 0, moved);
        return { ...p, items: items.map((item, i) => ({ ...item, sort_order: i })) };
      });
      return { palettes };
    });
    // Persist new order
    const palette = get().palettes.find((p) => p.id === paletteId);
    if (palette) {
      await db.reorderPaletteItems(palette.items.map((i, idx) => ({ id: i.id, sort_order: idx })));
    }
  },

  // --- Painting actions ---

  uploadPainting: async (userId, file, title, paletteId) => {
    const imagePath = await uploadPaintingImage(userId, file);
    if (!imagePath) return null;
    const painting = await db.createPainting({
      user_id: userId,
      title,
      image_path: imagePath,
      palette_id: paletteId ?? null,
    });
    if (!painting) return null;
    const imageUrl = await getPaintingImageUrl(imagePath);
    const withUrl: Painting = { ...painting, image_url: imageUrl ?? undefined };
    set((s) => ({ paintings: [withUrl, ...s.paintings] }));
    return withUrl;
  },

  updatePaintingInfo: async (id, updates) => {
    await db.updatePainting(id, updates);
    set((s) => ({
      paintings: s.paintings.map((p) =>
        p.id === id ? { ...p, ...updates, updated_at: new Date().toISOString() } : p,
      ),
    }));
  },

  deletePaintingFull: async (id) => {
    const painting = get().paintings.find((p) => p.id === id);
    if (painting) {
      await deletePaintingImage(painting.image_path);
    }
    await db.deletePainting(id);
    set((s) => ({ paintings: s.paintings.filter((p) => p.id !== id) }));
  },
}));
