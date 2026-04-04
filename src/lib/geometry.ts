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

/** Clamp a point to the nearest position on a convex hull boundary or interior */
export function clampToHull(hull: Point[], px: number, py: number): Point {
  if (hull.length === 0) return { x: px, y: py };
  if (hull.length === 1) return { x: hull[0].x, y: hull[0].y };

  // For a line segment (2 points), project onto the segment
  if (hull.length === 2) {
    const [a, b] = hull;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / len2));
    return { x: a.x + t * dx, y: a.y + t * dy };
  }

  // Already inside — return as-is
  if (pointInConvexHull(hull, px, py)) return { x: px, y: py };

  // Find nearest point on hull boundary
  let bestX = hull[0].x;
  let bestY = hull[0].y;
  let bestDist = Infinity;
  for (let i = 0; i < hull.length; i++) {
    const j = (i + 1) % hull.length;
    const ax = hull[i].x, ay = hull[i].y;
    const bx = hull[j].x, by = hull[j].y;
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
    const cx = ax + t * dx, cy = ay + t * dy;
    const dd = (px - cx) * (px - cx) + (py - cy) * (py - cy);
    if (dd < bestDist) {
      bestDist = dd;
      bestX = cx;
      bestY = cy;
    }
  }
  return { x: bestX, y: bestY };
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
