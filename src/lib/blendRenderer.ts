import type { Point } from '@/types/paint';
import { hexToRgb, toLinear, toSrgb } from './colorMath';
import {
  convexHull,
  padHull,
  pointInConvexHull,
  pointInCapsule,
} from './geometry';

export interface BlendRenderOptions {
  blendPositions: Point[];
  blendHexes: string[];
  canvasWidth: number;
  canvasHeight: number;
  scaleFactor: number; // S = w / 1040
}

/**
 * Render the blend fill onto a canvas context.
 * Uses an offscreen canvas at 1/4 resolution with IDW color blending.
 */
export function renderBlendFill(
  ctx: CanvasRenderingContext2D,
  opts: BlendRenderOptions,
): void {
  const { blendPositions, blendHexes, canvasWidth, canvasHeight, scaleFactor: S } = opts;
  if (blendPositions.length < 2) return;

  const blendLinears = blendHexes.map((h) => hexToRgb(h).map(toLinear));
  const eps = 0.001;
  const darkFactor = Math.max(0.7, 1 - blendHexes.length * 0.03);
  const SCALE = 4;
  const bw = Math.ceil(canvasWidth / SCALE);
  const bh = Math.ceil(canvasHeight / SCALE);
  const offscreen = document.createElement('canvas');
  offscreen.width = bw;
  offscreen.height = bh;
  const octx = offscreen.getContext('2d')!;
  const imgData = octx.createImageData(bw, bh);
  const data = imgData.data;

  const isLine = blendPositions.length === 2;
  const LINE_HALF_W = 24 * S;

  let bhullPoints: Point[] | null = null;
  let inShape: (px: number, py: number) => boolean;

  if (isLine) {
    const [a, b] = blendPositions;
    inShape = (px, py) =>
      pointInCapsule(a.x, a.y, b.x, b.y, LINE_HALF_W, px, py);
  } else {
    bhullPoints = convexHull(blendPositions);
    const PAD = 12 * S;
    const padded = padHull(bhullPoints, PAD);
    inShape = (px, py) => pointInConvexHull(padded, px, py);
  }

  // Bounding box
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  if (isLine) {
    blendPositions.forEach((p) => {
      minX = Math.min(minX, p.x - LINE_HALF_W);
      maxX = Math.max(maxX, p.x + LINE_HALF_W);
      minY = Math.min(minY, p.y - LINE_HALF_W);
      maxY = Math.max(maxY, p.y + LINE_HALF_W);
    });
  } else {
    const pad = 12 * S;
    blendPositions.forEach((p) => {
      minX = Math.min(minX, p.x - pad);
      maxX = Math.max(maxX, p.x + pad);
      minY = Math.min(minY, p.y - pad);
      maxY = Math.max(maxY, p.y + pad);
    });
  }

  const sMinX = Math.max(0, Math.floor(minX / SCALE));
  const sMaxX = Math.min(bw - 1, Math.ceil(maxX / SCALE));
  const sMinY = Math.max(0, Math.floor(minY / SCALE));
  const sMaxY = Math.min(bh - 1, Math.ceil(maxY / SCALE));

  for (let sy = sMinY; sy <= sMaxY; sy++) {
    for (let sx = sMinX; sx <= sMaxX; sx++) {
      const fx = sx * SCALE + SCALE / 2;
      const fy = sy * SCALE + SCALE / 2;
      if (!inShape(fx, fy)) continue;

      const weights: number[] = [];
      let totalW = 0;
      blendPositions.forEach((bp) => {
        const dx = fx - bp.x;
        const dy = fy - bp.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const wt = dist < 1 ? 1000 : 1 / (dist * dist);
        weights.push(wt);
        totalW += wt;
      });

      let r = 1,
        g = 1,
        b = 1;
      for (let i = 0; i < blendLinears.length; i++) {
        const nw = weights[i] / totalW;
        r *= Math.pow(Math.max(blendLinears[i][0], eps), nw);
        g *= Math.pow(Math.max(blendLinears[i][1], eps), nw);
        b *= Math.pow(Math.max(blendLinears[i][2], eps), nw);
      }
      r *= darkFactor;
      g *= darkFactor;
      b *= darkFactor;

      const idx = (sy * bw + sx) * 4;
      data[idx] = toSrgb(r);
      data[idx + 1] = toSrgb(g);
      data[idx + 2] = toSrgb(b);
      data[idx + 3] = 220;
    }
  }
  octx.putImageData(imgData, 0, 0);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(offscreen, 0, 0, bw, bh, 0, 0, canvasWidth, canvasHeight);
  ctx.restore();

  // Draw outline
  if (isLine) {
    ctx.beginPath();
    ctx.moveTo(blendPositions[0].x, blendPositions[0].y);
    ctx.lineTo(blendPositions[1].x, blendPositions[1].y);
    ctx.strokeStyle = 'rgba(139,69,19,0.5)';
    ctx.lineWidth = 2.5 * S;
    ctx.stroke();
  } else if (bhullPoints) {
    ctx.beginPath();
    ctx.moveTo(bhullPoints[0].x, bhullPoints[0].y);
    bhullPoints.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.strokeStyle = 'rgba(139,69,19,0.5)';
    ctx.lineWidth = 2.5 * S;
    ctx.stroke();
  }
}
