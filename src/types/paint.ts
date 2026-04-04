export interface Paint {
  name: string;
  hex: string;
  pigment: string;
  group: PaintGroup;
}

export interface PaintState extends Paint {
  enabled: boolean;
}

export type PaintGroup =
  | 'Yellows'
  | 'Oranges'
  | 'Reds & Pinks'
  | 'Violets'
  | 'Blues'
  | 'Greens'
  | 'Earth Tones'
  | 'Neutrals';

export const PAINT_GROUPS: PaintGroup[] = [
  'Yellows',
  'Oranges',
  'Reds & Pinks',
  'Violets',
  'Blues',
  'Greens',
  'Earth Tones',
  'Neutrals',
];

export interface MixDatum {
  ratio?: number;       // 0-100 (percentage of paint B)
  validated?: boolean;
  note?: string;
}

export interface GapInfo {
  title: string;
  colors: string[];
  description: string;
  dsName: string;
  slug: string;
}

export interface PaintPosition {
  x: number;
  y: number;
  idx: number;
  hue: number;
  sat: number;
  enabled: boolean;
}

export interface Point {
  x: number;
  y: number;
}
