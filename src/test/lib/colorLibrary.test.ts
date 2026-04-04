import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock supabase client before importing anything that uses it
vi.mock('@/lib/supabase/client', () => ({
  supabase: null,
}));

// Mock database functions to avoid real Supabase calls
vi.mock('@/lib/supabase/database', () => ({
  fetchCustomColors: vi.fn().mockResolvedValue([]),
  createCustomColor: vi.fn().mockResolvedValue(null),
  updateCustomColor: vi.fn().mockResolvedValue(undefined),
  deleteCustomColor: vi.fn().mockResolvedValue(undefined),
  fetchPalettes: vi.fn().mockResolvedValue([]),
  createPalette: vi.fn().mockResolvedValue(null),
  updatePalette: vi.fn().mockResolvedValue(undefined),
  deletePalette: vi.fn().mockResolvedValue(undefined),
  fetchPaletteItems: vi.fn().mockResolvedValue([]),
  addPaletteItem: vi.fn().mockResolvedValue(null),
  removePaletteItem: vi.fn().mockResolvedValue(undefined),
  reorderPaletteItems: vi.fn().mockResolvedValue(undefined),
  fetchPaintings: vi.fn().mockResolvedValue([]),
  createPainting: vi.fn().mockResolvedValue(null),
  updatePainting: vi.fn().mockResolvedValue(undefined),
  deletePainting: vi.fn().mockResolvedValue(undefined),
}));

// Mock storage functions
vi.mock('@/lib/supabase/storage', () => ({
  uploadPaintingImage: vi.fn().mockResolvedValue(null),
  getPaintingImageUrl: vi.fn().mockResolvedValue('https://example.com/img.jpg'),
  deletePaintingImage: vi.fn().mockResolvedValue(undefined),
}));

import { useColorLibrary } from '@/hooks/useColorLibrary';
import * as db from '@/lib/supabase/database';
import * as storage from '@/lib/supabase/storage';
import type { CustomColor, Painting, PaletteWithItems } from '@/types/library';

const mockColor: CustomColor = {
  id: 'color-1',
  user_id: 'user-1',
  name: 'Stormy Twilight',
  hex: '#5a4d6b',
  paint_indices: [0, 3],
  ratios: [60, 40],
  water_ratio: 0,
  note: 'Great for skies',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

const mockPalette: PaletteWithItems = {
  id: 'palette-1',
  user_id: 'user-1',
  name: 'Sunset Palette',
  description: 'Warm tones',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  items: [],
};

const mockPainting: Painting = {
  id: 'painting-1',
  user_id: 'user-1',
  title: 'Mountain Sunset',
  image_path: 'user-1/1234.jpg',
  palette_id: 'palette-1',
  ai_analysis: null,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  image_url: 'https://example.com/img.jpg',
};

describe('useColorLibrary store', () => {
  beforeEach(() => {
    // Reset store state
    useColorLibrary.setState({
      colors: [],
      palettes: [],
      paintings: [],
      loading: false,
      showSaveModal: false,
      showUploadModal: false,
      uploadModalPaletteId: null,
    });
    vi.clearAllMocks();
  });

  describe('save modal', () => {
    it('opens and closes the save modal', () => {
      expect(useColorLibrary.getState().showSaveModal).toBe(false);
      useColorLibrary.getState().openSaveModal();
      expect(useColorLibrary.getState().showSaveModal).toBe(true);
      useColorLibrary.getState().closeSaveModal();
      expect(useColorLibrary.getState().showSaveModal).toBe(false);
    });
  });

  describe('saveColor', () => {
    it('adds a color to the store when DB insert succeeds', async () => {
      vi.mocked(db.createCustomColor).mockResolvedValueOnce(mockColor);

      const result = await useColorLibrary.getState().saveColor({
        user_id: 'user-1',
        name: 'Stormy Twilight',
        hex: '#5a4d6b',
        paint_indices: [0, 3],
        ratios: [60, 40],
        note: 'Great for skies',
      });

      expect(result).toEqual(mockColor);
      expect(useColorLibrary.getState().colors).toHaveLength(1);
      expect(useColorLibrary.getState().colors[0].name).toBe('Stormy Twilight');
    });

    it('returns null and does not add when DB insert fails', async () => {
      vi.mocked(db.createCustomColor).mockResolvedValueOnce(null);

      const result = await useColorLibrary.getState().saveColor({
        user_id: 'user-1',
        name: 'Test',
        hex: '#000',
        paint_indices: [0],
        ratios: [100],
      });

      expect(result).toBeNull();
      expect(useColorLibrary.getState().colors).toHaveLength(0);
    });
  });

  describe('updateColor', () => {
    it('updates a color name in the store', async () => {
      useColorLibrary.setState({ colors: [mockColor] });

      await useColorLibrary.getState().updateColor('color-1', { name: 'Midnight Sky' });

      expect(useColorLibrary.getState().colors[0].name).toBe('Midnight Sky');
      expect(db.updateCustomColor).toHaveBeenCalledWith('color-1', { name: 'Midnight Sky' });
    });
  });

  describe('deleteColor', () => {
    it('removes a color from the store', async () => {
      useColorLibrary.setState({ colors: [mockColor] });

      await useColorLibrary.getState().deleteColor('color-1');

      expect(useColorLibrary.getState().colors).toHaveLength(0);
      expect(db.deleteCustomColor).toHaveBeenCalledWith('color-1');
    });

    it('removes color references from palette items', async () => {
      useColorLibrary.setState({
        colors: [mockColor],
        palettes: [{
          ...mockPalette,
          items: [{
            id: 'item-1',
            palette_id: 'palette-1',
            custom_color_id: 'color-1',
            paint_index: null,
            sort_order: 0,
            name: 'Stormy Twilight',
            hex: '#5a4d6b',
          }],
        }],
      });

      await useColorLibrary.getState().deleteColor('color-1');

      expect(useColorLibrary.getState().palettes[0].items).toHaveLength(0);
    });
  });

  describe('createPalette', () => {
    it('adds a palette to the store when DB insert succeeds', async () => {
      const dbPalette = { ...mockPalette };
      vi.mocked(db.createPalette).mockResolvedValueOnce(dbPalette);

      const result = await useColorLibrary.getState().createPalette({
        user_id: 'user-1',
        name: 'Sunset Palette',
      });

      expect(result).toBeTruthy();
      expect(result?.name).toBe('Sunset Palette');
      expect(useColorLibrary.getState().palettes).toHaveLength(1);
    });
  });

  describe('deletePalette', () => {
    it('removes a palette from the store', async () => {
      useColorLibrary.setState({ palettes: [mockPalette] });

      await useColorLibrary.getState().deletePalette('palette-1');

      expect(useColorLibrary.getState().palettes).toHaveLength(0);
      expect(db.deletePalette).toHaveBeenCalledWith('palette-1');
    });
  });

  describe('clearLibrary', () => {
    it('clears all colors, palettes, and paintings', () => {
      useColorLibrary.setState({
        colors: [mockColor],
        palettes: [mockPalette],
        paintings: [mockPainting],
        loading: true,
      });

      useColorLibrary.getState().clearLibrary();

      expect(useColorLibrary.getState().colors).toHaveLength(0);
      expect(useColorLibrary.getState().palettes).toHaveLength(0);
      expect(useColorLibrary.getState().paintings).toHaveLength(0);
      expect(useColorLibrary.getState().loading).toBe(false);
    });
  });

  describe('movePaletteItem', () => {
    it('reorders items within a palette', async () => {
      const paletteWithItems: PaletteWithItems = {
        ...mockPalette,
        items: [
          { id: 'a', palette_id: 'palette-1', custom_color_id: 'c1', paint_index: null, sort_order: 0, name: 'Red', hex: '#f00' },
          { id: 'b', palette_id: 'palette-1', custom_color_id: 'c2', paint_index: null, sort_order: 1, name: 'Blue', hex: '#00f' },
          { id: 'c', palette_id: 'palette-1', custom_color_id: 'c3', paint_index: null, sort_order: 2, name: 'Green', hex: '#0f0' },
        ],
      };
      useColorLibrary.setState({ palettes: [paletteWithItems] });

      await useColorLibrary.getState().movePaletteItem('palette-1', 0, 2);

      const items = useColorLibrary.getState().palettes[0].items;
      expect(items[0].name).toBe('Blue');
      expect(items[1].name).toBe('Green');
      expect(items[2].name).toBe('Red');
      expect(items[0].sort_order).toBe(0);
      expect(items[1].sort_order).toBe(1);
      expect(items[2].sort_order).toBe(2);
    });
  });

  // --- Painting tests ---

  describe('upload modal', () => {
    it('opens and closes the upload modal', () => {
      expect(useColorLibrary.getState().showUploadModal).toBe(false);
      useColorLibrary.getState().openUploadModal('palette-1');
      expect(useColorLibrary.getState().showUploadModal).toBe(true);
      expect(useColorLibrary.getState().uploadModalPaletteId).toBe('palette-1');
      useColorLibrary.getState().closeUploadModal();
      expect(useColorLibrary.getState().showUploadModal).toBe(false);
      expect(useColorLibrary.getState().uploadModalPaletteId).toBeNull();
    });

    it('opens without palette id', () => {
      useColorLibrary.getState().openUploadModal();
      expect(useColorLibrary.getState().uploadModalPaletteId).toBeNull();
    });
  });

  describe('uploadPainting', () => {
    it('adds a painting to the store when upload succeeds', async () => {
      vi.mocked(storage.uploadPaintingImage).mockResolvedValueOnce('user-1/1234.jpg');
      vi.mocked(db.createPainting).mockResolvedValueOnce({
        ...mockPainting,
        image_url: undefined,
      });

      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const result = await useColorLibrary.getState().uploadPainting('user-1', file, 'Mountain Sunset', 'palette-1');

      expect(result).toBeTruthy();
      expect(result?.title).toBe('Mountain Sunset');
      expect(useColorLibrary.getState().paintings).toHaveLength(1);
      expect(storage.uploadPaintingImage).toHaveBeenCalledWith('user-1', file);
    });

    it('returns null when storage upload fails', async () => {
      vi.mocked(storage.uploadPaintingImage).mockResolvedValueOnce(null);

      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const result = await useColorLibrary.getState().uploadPainting('user-1', file, 'Test', null);

      expect(result).toBeNull();
      expect(useColorLibrary.getState().paintings).toHaveLength(0);
    });
  });

  describe('updatePaintingInfo', () => {
    it('updates painting title in the store', async () => {
      useColorLibrary.setState({ paintings: [mockPainting] });

      await useColorLibrary.getState().updatePaintingInfo('painting-1', { title: 'Evening Sky' });

      expect(useColorLibrary.getState().paintings[0].title).toBe('Evening Sky');
      expect(db.updatePainting).toHaveBeenCalledWith('painting-1', { title: 'Evening Sky' });
    });

    it('links/unlinks painting to palette', async () => {
      useColorLibrary.setState({ paintings: [mockPainting] });

      await useColorLibrary.getState().updatePaintingInfo('painting-1', { palette_id: null });

      expect(useColorLibrary.getState().paintings[0].palette_id).toBeNull();
    });
  });

  describe('deletePaintingFull', () => {
    it('removes painting from store and deletes from storage', async () => {
      useColorLibrary.setState({ paintings: [mockPainting] });

      await useColorLibrary.getState().deletePaintingFull('painting-1');

      expect(useColorLibrary.getState().paintings).toHaveLength(0);
      expect(storage.deletePaintingImage).toHaveBeenCalledWith('user-1/1234.jpg');
      expect(db.deletePainting).toHaveBeenCalledWith('painting-1');
    });
  });
});
