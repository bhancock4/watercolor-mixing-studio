import type { Paint } from '@/types/paint';

export const ALL_PAINTS: readonly Paint[] = [
  // Yellows
  { name: 'Hansa Yellow Light',        hex: '#f7e44d', pigment: 'PY3',        group: 'Yellows',        owned: true  },
  { name: 'New Gamboge',               hex: '#f0a830', pigment: 'PY153',      group: 'Yellows',        owned: true  },
  { name: 'Yellow Ochre',              hex: '#c8a955', pigment: 'PY43',       group: 'Yellows',        owned: false },
  { name: 'Raw Sienna',                hex: '#c68c3c', pigment: 'PBr7',       group: 'Yellows',        owned: false },
  // Oranges & Reds
  { name: 'Transparent Pyrrol Orange', hex: '#e06028', pigment: 'PO71',       group: 'Oranges & Reds', owned: true  },
  { name: 'Pyrrol Scarlet',            hex: '#e23d28', pigment: 'PR255',      group: 'Oranges & Reds', owned: true  },
  { name: 'Quinacridone Rose',         hex: '#d94878', pigment: 'PV19',       group: 'Oranges & Reds', owned: true  },
  { name: 'Burnt Sienna',              hex: '#8b4c28', pigment: 'PBr7',       group: 'Oranges & Reds', owned: false },
  { name: 'Burnt Umber',               hex: '#5c3a1e', pigment: 'PBr7',       group: 'Oranges & Reds', owned: false },
  { name: 'Quinacridone Coral',        hex: '#e07050', pigment: 'PR209',      group: 'Oranges & Reds', owned: false },
  // Violets
  { name: 'Quinacridone Violet',       hex: '#7b2d5b', pigment: 'PV19',       group: 'Violets',        owned: true  },
  { name: 'Carbazole Violet',          hex: '#3a1555', pigment: 'PV23',       group: 'Violets',        owned: false },
  // Blues
  { name: 'French Ultramarine',        hex: '#2b3f8e', pigment: 'PB29',       group: 'Blues',          owned: true  },
  { name: 'Phthalo Blue (GS)',         hex: '#0a5e8c', pigment: 'PB15:3',     group: 'Blues',          owned: true  },
  { name: 'Cerulean Blue',             hex: '#5e9ebe', pigment: 'PB35',       group: 'Blues',          owned: false },
  { name: 'Indigo',                    hex: '#1a2940', pigment: 'PB60+PBk6',  group: 'Blues',          owned: false },
  { name: 'Cobalt Blue',               hex: '#3060a8', pigment: 'PB28',       group: 'Blues',          owned: false },
  // Greens
  { name: 'Phthalo Green (BS)',        hex: '#007a5e', pigment: 'PG7',        group: 'Greens',         owned: true  },
  { name: 'Sap Green',                 hex: '#5a7a28', pigment: 'PG36+PY150', group: 'Greens',         owned: true  },
  { name: 'Cobalt Teal Blue',          hex: '#30b0a0', pigment: 'PG50',       group: 'Greens',         owned: false },
  { name: 'Undersea Green',            hex: '#2a5548', pigment: 'PBk7+PG7',   group: 'Greens',         owned: false },
  // Neutrals
  { name: "Payne's Gray",              hex: '#3a4555', pigment: 'PB29+PBk7',  group: 'Neutrals',       owned: false },
  { name: 'Lunar Black',               hex: '#2a2a2a', pigment: 'PBk11',      group: 'Neutrals',       owned: false },
] as const;

export function dsSearchUrl(name: string): string {
  const q = name.replace(/\s*\(.*\)\s*/g, '').replace(/\s+/g, '+');
  return `https://danielsmith.com/?s=${q}+watercolor`;
}
