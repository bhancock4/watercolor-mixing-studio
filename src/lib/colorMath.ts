/** Convert hex color string to [R, G, B] (0-255) */
export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Convert R, G, B (0-255) to hex string */
export function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) =>
        Math.round(Math.max(0, Math.min(255, v)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}

/** sRGB (0-255) to linear (0-1) */
export function toLinear(c: number): number {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** Linear (0-1) to sRGB (0-255) */
export function toSrgb(c: number): number {
  c = Math.max(0, Math.min(1, c));
  return c <= 0.0031308
    ? c * 12.92 * 255
    : (1.055 * Math.pow(c, 1 / 2.4) - 0.055) * 255;
}

/**
 * Subtractive mix of two hex colors.
 * Uses geometric mean in linear RGB space.
 * @param ratio - 0 = all hex1, 1 = all hex2, 0.5 = equal
 */
export function mixColors(
  hex1: string,
  hex2: string,
  ratio: number = 0.5,
): string {
  const rgb1 = hexToRgb(hex1).map(toLinear);
  const rgb2 = hexToRgb(hex2).map(toLinear);
  const eps = 0.001;
  const mixed = rgb1.map((c1, i) => {
    const v1 = Math.max(c1, eps);
    const v2 = Math.max(rgb2[i], eps);
    return Math.pow(v1, 1 - ratio) * Math.pow(v2, ratio);
  });
  const dark = 0.92 + 0.08 * Math.abs(ratio - 0.5) * 2;
  return rgbToHex(...(mixed.map((c) => toSrgb(c * dark)) as [number, number, number]));
}

/**
 * N-color weighted subtractive mix (weighted geometric mean in linear space).
 */
export function mixColorsWeighted(
  hexColors: string[],
  weights: number[],
): string {
  const eps = 0.001;
  const linears = hexColors.map((h) => hexToRgb(h).map(toLinear));
  const totalW = weights.reduce((a, b) => a + b, 0);
  if (totalW === 0) return '#808080';
  const nw = weights.map((w) => w / totalW);
  const mixed = [0, 1, 2].map((ch) => {
    let prod = 1;
    for (let i = 0; i < linears.length; i++) {
      prod *= Math.pow(Math.max(linears[i][ch], eps), nw[i]);
    }
    return prod;
  });
  // Scale darkening by how mixed the blend is — concentrated weights darken less
  const maxW = Math.max(...nw);
  const mixedness = 1 - maxW; // 0 = pure single paint, approaches 1 = evenly mixed
  const darkFactor = Math.max(0.7, 1 - hexColors.length * 0.03 * mixedness);
  return rgbToHex(...(mixed.map((c) => toSrgb(c * darkFactor)) as [number, number, number]));
}

/**
 * Simulate watercolor dilution by blending toward paper white.
 * @param hex - the paint/mix color
 * @param water - 0 = full strength, 1 = pure paper white
 */
export function diluteWithWater(hex: string, water: number): string {
  if (water <= 0) return hex;
  const rgb = hexToRgb(hex).map(toLinear);
  // Paper white in linear space
  const white = 1.0;
  // Blend in linear space for perceptual accuracy
  const diluted = rgb.map((c) => c + (white - c) * water);
  return rgbToHex(...(diluted.map(toSrgb) as [number, number, number]));
}

/** Convert hex to HSL { h: 0-360, s: 0-1, l: 0-1 } */
export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (d > 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: h * 360, s, l };
}

/** Generate a mix key for two paint indices (always min-max) */
export function getMixKey(a: number, b: number): string {
  return `${Math.min(a, b)}-${Math.max(a, b)}`;
}
