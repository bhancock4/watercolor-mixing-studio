import { describe, it, expect } from 'vitest';
import {
  cross,
  convexHull,
  pointInConvexHull,
  pointInCapsule,
  clampToHull,
  padHull,
} from '@/lib/geometry';

describe('cross', () => {
  it('positive for CCW turn', () => {
    expect(cross({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 })).toBeGreaterThan(0);
  });
  it('negative for CW turn', () => {
    expect(cross({ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 0 })).toBeLessThan(0);
  });
  it('zero for collinear', () => {
    expect(cross({ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 })).toBe(0);
  });
});

describe('convexHull', () => {
  it('returns all points for a triangle', () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 5, y: 10 },
    ];
    const hull = convexHull(pts);
    expect(hull).toHaveLength(3);
  });

  it('excludes interior point', () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 10 },
      { x: 5, y: 5 }, // interior
    ];
    const hull = convexHull(pts);
    expect(hull).toHaveLength(4);
  });

  it('handles 2 points', () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 5, y: 5 },
    ];
    const hull = convexHull(pts);
    expect(hull.length).toBe(2);
  });
});

describe('pointInConvexHull', () => {
  const triangle = convexHull([
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 5, y: 10 },
  ]);

  it('center is inside', () => {
    expect(pointInConvexHull(triangle, 5, 3)).toBe(true);
  });

  it('outside point is outside', () => {
    expect(pointInConvexHull(triangle, -5, -5)).toBe(false);
  });

  it('far away point is outside', () => {
    expect(pointInConvexHull(triangle, 100, 100)).toBe(false);
  });
});

describe('pointInCapsule', () => {
  it('midpoint is inside', () => {
    expect(pointInCapsule(0, 0, 10, 0, 3, 5, 0)).toBe(true);
  });

  it('point near endpoint is inside', () => {
    expect(pointInCapsule(0, 0, 10, 0, 3, 0, 2)).toBe(true);
  });

  it('far point is outside', () => {
    expect(pointInCapsule(0, 0, 10, 0, 3, 5, 10)).toBe(false);
  });

  it('point on perpendicular within width is inside', () => {
    expect(pointInCapsule(0, 0, 10, 0, 3, 5, 2.5)).toBe(true);
  });
});

describe('clampToHull', () => {
  const triangle = convexHull([
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 5, y: 10 },
  ]);

  it('returns same point when inside hull', () => {
    const p = clampToHull(triangle, 5, 3);
    expect(p.x).toBe(5);
    expect(p.y).toBe(3);
  });

  it('clamps outside point to nearest edge', () => {
    const p = clampToHull(triangle, -5, 0);
    expect(p.x).toBeCloseTo(0);
    expect(p.y).toBeCloseTo(0);
  });

  it('projects onto line segment for 2 points', () => {
    const seg = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
    const p = clampToHull(seg, 5, 5);
    expect(p.x).toBeCloseTo(5);
    expect(p.y).toBeCloseTo(0);
  });

  it('clamps to endpoint for 2 points', () => {
    const seg = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
    const p = clampToHull(seg, -5, 0);
    expect(p.x).toBeCloseTo(0);
    expect(p.y).toBeCloseTo(0);
  });

  it('returns single point for 1-point hull', () => {
    const p = clampToHull([{ x: 3, y: 7 }], 10, 20);
    expect(p.x).toBe(3);
    expect(p.y).toBe(7);
  });
});

describe('padHull', () => {
  it('expands the hull outward', () => {
    const hull = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 5, y: 10 },
    ];
    const padded = padHull(hull, 5);
    // Each point should be farther from centroid
    const cx = 5, cy = 10 / 3;
    padded.forEach((p, i) => {
      const origDist = Math.sqrt((hull[i].x - cx) ** 2 + (hull[i].y - cy) ** 2);
      const paddedDist = Math.sqrt((p.x - cx) ** 2 + (p.y - cy) ** 2);
      expect(paddedDist).toBeGreaterThan(origDist);
    });
  });
});
