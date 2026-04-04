/** Client-side types for the color library and palette builder */

export interface CustomColor {
  id: string;
  user_id: string;
  name: string;
  hex: string;
  paint_indices: number[];
  ratios: number[];
  water_ratio: number;
  note: string | null;
  created_at: string;
  updated_at: string;
}

export interface Palette {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaletteItem {
  id: string;
  palette_id: string;
  custom_color_id: string | null;
  paint_index: number | null;
  sort_order: number;
}

/** Resolved palette item — either a custom color or a tube paint reference */
export interface ResolvedPaletteItem extends PaletteItem {
  name: string;
  hex: string;
}

export interface PaletteWithItems extends Palette {
  items: ResolvedPaletteItem[];
}

export interface Painting {
  id: string;
  user_id: string;
  title: string;
  image_path: string;
  palette_id: string | null;
  ai_analysis: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
  /** Resolved client-side from image_path via Supabase Storage */
  image_url?: string;
}
