import { describe, it, expect } from 'vitest';
import {
  hexToRgb,
  rgbToHex,
  toLinear,
  toSrgb,
  mixColors,
  mixColorsWeighted,
  diluteWithWater,
  hexToHsl,
  getMixKey,
} from '@/lib/colorMath';

describe('hexToRgb', () => {
  it('parses black', () => {
    expect(hexToRgb('#000000')).toEqual([0, 0, 0]);
  });
  it('parses white', () => {
    expect(hexToRgb('#ffffff')).toEqual([255, 255, 255]);
  });
  it('parses a color', () => {
    expect(hexToRgb('#f7e44d')).toEqual([247, 228, 77]);
  });
});

describe('rgbToHex', () => {
  it('converts black', () => {
    expect(rgbToHex(0, 0, 0)).toBe('#000000');
  });
  it('converts white', () => {
    expect(rgbToHex(255, 255, 255)).toBe('#ffffff');
  });
  it('clamps out-of-range', () => {
    expect(rgbToHex(300, -10, 128)).toBe('#ff0080');
  });
});

describe('hexToRgb / rgbToHex roundtrip', () => {
  const colors = ['#000000', '#ffffff', '#f7e44d', '#0a5e8c', '#7b2d5b'];
  colors.forEach((hex) => {
    it(`roundtrips ${hex}`, () => {
      const [r, g, b] = hexToRgb(hex);
      expect(rgbToHex(r, g, b)).toBe(hex);
    });
  });
});

describe('toLinear / toSrgb roundtrip', () => {
  it('roundtrips mid-gray', () => {
    const linear = toLinear(128);
    const back = toSrgb(linear);
    expect(Math.round(back)).toBe(128);
  });
  it('roundtrips 0', () => {
    expect(toSrgb(toLinear(0))).toBeCloseTo(0, 1);
  });
  it('roundtrips 255', () => {
    expect(toSrgb(toLinear(255))).toBeCloseTo(255, 1);
  });
});

describe('mixColors', () => {
  it('returns hex1 at ratio 0', () => {
    const result = mixColors('#ff0000', '#0000ff', 0);
    // Not exactly #ff0000 due to darkening, but should be very red
    const [r, , b] = hexToRgb(result);
    expect(r).toBeGreaterThan(200);
    expect(b).toBeLessThan(20);
  });

  it('returns hex2 at ratio 1', () => {
    const result = mixColors('#ff0000', '#0000ff', 1);
    const [r, , b] = hexToRgb(result);
    expect(r).toBeLessThan(20);
    expect(b).toBeGreaterThan(200);
  });

  it('is deterministic', () => {
    const a = mixColors('#f7e44d', '#0a5e8c', 0.5);
    const b = mixColors('#f7e44d', '#0a5e8c', 0.5);
    expect(a).toBe(b);
  });

  it('defaults to 50/50', () => {
    expect(mixColors('#f7e44d', '#0a5e8c')).toBe(
      mixColors('#f7e44d', '#0a5e8c', 0.5),
    );
  });

  // Snapshot known mixes from the original app
  it('matches known mix: Hansa Yellow + Phthalo Blue at 50/50', () => {
    const result = mixColors('#f7e44d', '#0a5e8c', 0.5);
    expect(result).toMatch(/^#[0-9a-f]{6}$/);
    // Just verify it produces a greenish color (not red)
    const hsl = hexToHsl(result);
    expect(hsl.h).toBeGreaterThan(60);
    expect(hsl.h).toBeLessThan(200);
  });
});

describe('mixColorsWeighted', () => {
  it('returns gray for zero weights', () => {
    expect(mixColorsWeighted(['#ff0000', '#0000ff'], [0, 0])).toBe('#808080');
  });

  it('with equal weights matches pairwise mix', () => {
    const pairwise = mixColors('#f7e44d', '#0a5e8c', 0.5);
    const weighted = mixColorsWeighted(['#f7e44d', '#0a5e8c'], [1, 1]);
    // They use slightly different darkening, so just check they're close
    const [pr, pg, pb] = hexToRgb(pairwise);
    const [wr, wg, wb] = hexToRgb(weighted);
    expect(Math.abs(pr - wr)).toBeLessThan(30);
    expect(Math.abs(pg - wg)).toBeLessThan(30);
    expect(Math.abs(pb - wb)).toBeLessThan(30);
  });
});

describe('diluteWithWater', () => {
  it('returns original color at 0 dilution', () => {
    expect(diluteWithWater('#8b4c28', 0)).toBe('#8b4c28');
  });

  it('returns white at full dilution', () => {
    expect(diluteWithWater('#8b4c28', 1)).toBe('#ffffff');
  });

  it('lightens the color at 50% dilution', () => {
    const diluted = hexToRgb(diluteWithWater('#8b4c28', 0.5));
    const original = hexToRgb('#8b4c28');
    expect(diluted[0]).toBeGreaterThan(original[0]);
    expect(diluted[1]).toBeGreaterThan(original[1]);
    expect(diluted[2]).toBeGreaterThan(original[2]);
  });
});

describe('hexToHsl', () => {
  it('red is hue ~0', () => {
    const { h, s } = hexToHsl('#ff0000');
    expect(h).toBeCloseTo(0, 0);
    expect(s).toBeCloseTo(1, 1);
  });

  it('green is hue ~120', () => {
    const { h } = hexToHsl('#00ff00');
    expect(h).toBeCloseTo(120, 0);
  });

  it('gray has zero saturation', () => {
    const { s } = hexToHsl('#808080');
    expect(s).toBeCloseTo(0, 1);
  });
});

describe('getMixKey', () => {
  it('orders min-max', () => {
    expect(getMixKey(5, 2)).toBe('2-5');
    expect(getMixKey(2, 5)).toBe('2-5');
  });
  it('handles equal', () => {
    expect(getMixKey(3, 3)).toBe('3-3');
  });
});
