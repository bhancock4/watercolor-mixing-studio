import type { Point } from '@/types/paint';

/** Cross product of vectors OA and OB */
export function cross(O: Point, A: Point, B: Point): number {
  return (A.x - O.x) * (B.y - O.y) - (A.y - O.y) * (B.x - O.x);
}

/**
 * Compute the convex hull of a set of points using Andrew's monotone chain.
 * Returns points in counter-clockwise order.
 */
export function convexHull(points: Point[]): Point[] {
  if (points.length < 3) return [...points];
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const lo: Point[] = [];
  for (const p of sorted) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0)
      lo.pop();
    lo.push(p);
  }
  const up: Point[] = [];
  for (const p of [...sorted].reverse()) {
    while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0)
      up.pop();
    up.push(p);
  }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

/** Test if a point is inside a convex hull (CCW winding) */
export function pointInConvexHull(hull: Point[], px: number, py: number): boolean {
  for (let i = 0; i < hull.length; i++) {
    const j = (i + 1) % hull.length;
    if (
      (hull[j].x - hull[i].x) * (py - hull[i].y) -
        (hull[j].y - hull[i].y) * (px - hull[i].x) <
      0
    )
      return false;
  }
  return true;
}

/** Test if a point is within a capsule (line segment with half-width radius) */
export function pointInCapsule(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  halfWidth: number,
  px: number,
  py: number,
): boolean {
  const ldx = bx - ax;
  const ldy = by - ay;
  const len2 = ldx * ldx + ldy * ldy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * ldx + (py - ay) * ldy) / len2));
  const projX = ax + t * ldx;
  const projY = ay + t * ldy;
  const dd = (px - projX) * (px - projX) + (py - projY) * (py - projY);
  return dd <= halfWidth * halfWidth;
}

/** Pad a convex hull outward from its centroid */
export function padHull(hull: Point[], padding: number): Point[] {
  const cx = hull.reduce((s, p) => s + p.x, 0) / hull.length;
  const cy = hull.reduce((s, p) => s + p.y, 0) / hull.length;
  return hull.map((p) => {
    const dx = p.x - cx;
    const dy = p.y - cy;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    return { x: p.x + (dx / d) * padding, y: p.y + (dy / d) * padding };
  });
}
