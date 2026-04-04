import type { GapInfo } from '@/types/paint';

export const GAPS: readonly GapInfo[] = [
  {
    title: 'Earth Tones & Browns',
    colors: ['#a0522d', '#8b6914', '#d2b48c'],
    description:
      "No earth pigments — you can't easily reach warm browns, raw sienna, or tan. Mixing complements gets muddy rather than the rich, transparent earths that landscape painting relies on.",
    dsName: 'Burnt Sienna',
    slug: 'burnt-sienna',
  },
  {
    title: 'Cerulean / Sky Blue',
    colors: ['#87ceeb', '#6fb7d4', '#a8d8ea'],
    description:
      'Your blues are deep & saturated. The light, slightly opaque, granulating sky-blue zone is a gap — diluting Phthalo Blue isn\'t the same as a true cerulean.',
    dsName: 'Cerulean Blue',
    slug: 'cerulean-blue',
  },
  {
    title: 'Deep Darks & Neutrals',
    colors: ['#1a1a2e', '#2d3436', '#4a4a4a'],
    description:
      'No near-black pigment. Mixing Ultramarine + Phthalo Green gets close but lacks depth and convenience. Controlled neutral grays are hard without a dedicated dark.',
    dsName: 'Indigo',
    slug: 'indigo',
  },
  {
    title: 'Muted / Desaturated Tones',
    colors: ['#c4a882', '#b8a99a', '#a89080'],
    description:
      'Your palette is almost entirely high-chroma. Realistic scenes need dusty pinks, sage greens, stone grays. Mixing complements to desaturate is unpredictable.',
    dsName: 'Yellow Ochre',
    slug: 'yellow-ochre',
  },
  {
    title: 'Turquoise / Teal',
    colors: ['#40e0d0', '#20b2aa', '#48d1cc'],
    description:
      'Between Phthalo Blue and Phthalo Green there\'s a bright turquoise gap. The mix trends dark. No two-paint combo replicates a true granulating turquoise.',
    dsName: 'Cobalt Teal Blue',
    slug: 'cobalt-teal-blue',
  },
];
