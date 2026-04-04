import type { MixDatum } from '@/types/paint';
import type { CustomColor, Palette, PaletteItem, Painting } from '@/types/library';
import { supabase } from './client';

// --- Paint Preferences ---

export async function fetchPaintPreferences(userId: string): Promise<Record<string, boolean> | null> {
  if (!supabase) return null;
  const { data } = await supabase
    .from('paint_preferences')
    .select('enabled_map')
    .eq('user_id', userId)
    .single();
  return (data?.enabled_map as Record<string, boolean>) ?? null;
}

export async function upsertPaintPreferences(userId: string, enabledMap: Record<string, boolean>) {
  if (!supabase) return;
  await supabase
    .from('paint_preferences')
    .upsert({ user_id: userId, enabled_map: enabledMap, updated_at: new Date().toISOString() });
}

// --- Mix Data ---

export async function fetchMixData(userId: string): Promise<Record<string, MixDatum> | null> {
  if (!supabase) return null;
  const { data } = await supabase
    .from('mix_data')
    .select('data')
    .eq('user_id', userId)
    .single();
  return (data?.data as Record<string, MixDatum>) ?? null;
}

export async function upsertMixData(userId: string, mixData: Record<string, MixDatum>) {
  if (!supabase) return;
  await supabase
    .from('mix_data')
    .upsert({ user_id: userId, data: mixData, updated_at: new Date().toISOString() });
}

// --- Custom Colors ---

export async function fetchCustomColors(userId: string): Promise<CustomColor[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('custom_colors')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return (data as CustomColor[]) ?? [];
}

export async function createCustomColor(params: {
  user_id: string;
  name: string;
  hex: string;
  paint_indices: number[];
  ratios: number[];
  water_ratio?: number;
  note?: string;
}): Promise<CustomColor | null> {
  if (!supabase) return null;
  const { data } = await supabase
    .from('custom_colors')
    .insert(params)
    .select()
    .single();
  return (data as CustomColor) ?? null;
}

export async function updateCustomColor(id: string, updates: { name?: string; note?: string | null }) {
  if (!supabase) return;
  await supabase
    .from('custom_colors')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);
}

export async function deleteCustomColor(id: string) {
  if (!supabase) return;
  await supabase.from('custom_colors').delete().eq('id', id);
}

// --- Palettes ---

export async function fetchPalettes(userId: string): Promise<Palette[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('palettes')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return (data as Palette[]) ?? [];
}

export async function createPalette(params: {
  user_id: string;
  name: string;
  description?: string;
}): Promise<Palette | null> {
  if (!supabase) return null;
  const { data } = await supabase
    .from('palettes')
    .insert(params)
    .select()
    .single();
  return (data as Palette) ?? null;
}

export async function updatePalette(id: string, updates: { name?: string; description?: string | null }) {
  if (!supabase) return;
  await supabase
    .from('palettes')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);
}

export async function deletePalette(id: string) {
  if (!supabase) return;
  await supabase.from('palettes').delete().eq('id', id);
}

// --- Palette Items ---

export async function fetchPaletteItems(paletteId: string): Promise<PaletteItem[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('palette_items')
    .select('*')
    .eq('palette_id', paletteId)
    .order('sort_order');
  return (data as PaletteItem[]) ?? [];
}

export async function addPaletteItem(params: {
  palette_id: string;
  custom_color_id?: string;
  paint_index?: number;
  sort_order: number;
}): Promise<PaletteItem | null> {
  if (!supabase) return null;
  const { data } = await supabase
    .from('palette_items')
    .insert(params)
    .select()
    .single();
  return (data as PaletteItem) ?? null;
}

export async function removePaletteItem(id: string) {
  if (!supabase) return;
  await supabase.from('palette_items').delete().eq('id', id);
}

export async function reorderPaletteItems(items: { id: string; sort_order: number }[]) {
  if (!supabase) return;
  for (const item of items) {
    await supabase
      .from('palette_items')
      .update({ sort_order: item.sort_order })
      .eq('id', item.id);
  }
}

// --- Paintings ---

export async function fetchPaintings(userId: string): Promise<Painting[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('paintings')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return (data as Painting[]) ?? [];
}

export async function createPainting(params: {
  user_id: string;
  title: string;
  image_path: string;
  palette_id?: string | null;
}): Promise<Painting | null> {
  if (!supabase) return null;
  const { data } = await supabase
    .from('paintings')
    .insert(params)
    .select()
    .single();
  return (data as Painting) ?? null;
}

export async function updatePainting(id: string, updates: { title?: string; palette_id?: string | null }) {
  if (!supabase) return;
  await supabase
    .from('paintings')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);
}

export async function deletePainting(id: string) {
  if (!supabase) return;
  await supabase.from('paintings').delete().eq('id', id);
}
