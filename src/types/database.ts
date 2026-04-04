import type { MixDatum } from './paint';

/** Supabase Database type definitions (matches supabase/schema.sql) */
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
        };
        Update: {
          display_name?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      paint_preferences: {
        Row: {
          user_id: string;
          enabled_map: Record<string, boolean>;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          enabled_map?: Record<string, boolean>;
        };
        Update: {
          user_id?: string;
          enabled_map?: Record<string, boolean>;
          updated_at?: string;
        };
        Relationships: [];
      };
      mix_data: {
        Row: {
          user_id: string;
          data: Record<string, MixDatum>;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          data?: Record<string, MixDatum>;
        };
        Update: {
          user_id?: string;
          data?: Record<string, MixDatum>;
          updated_at?: string;
        };
        Relationships: [];
      };
      custom_colors: {
        Row: {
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
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          hex: string;
          paint_indices: number[];
          ratios: number[];
          water_ratio?: number;
          note?: string | null;
        };
        Update: {
          name?: string;
          hex?: string;
          paint_indices?: number[];
          ratios?: number[];
          water_ratio?: number;
          note?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      palettes: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
        };
        Update: {
          name?: string;
          description?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      palette_items: {
        Row: {
          id: string;
          palette_id: string;
          custom_color_id: string | null;
          paint_index: number | null;
          sort_order: number;
        };
        Insert: {
          id?: string;
          palette_id: string;
          custom_color_id?: string | null;
          paint_index?: number | null;
          sort_order?: number;
        };
        Update: {
          custom_color_id?: string | null;
          paint_index?: number | null;
          sort_order?: number;
        };
        Relationships: [];
      };
      paintings: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          image_path: string;
          palette_id: string | null;
          ai_analysis: Record<string, unknown> | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          image_path: string;
          palette_id?: string | null;
          ai_analysis?: Record<string, unknown> | null;
        };
        Update: {
          title?: string;
          image_path?: string;
          palette_id?: string | null;
          ai_analysis?: Record<string, unknown> | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
