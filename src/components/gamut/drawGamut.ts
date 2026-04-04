import type { PaintState, PaintPosition, MixDatum } from '@/types/paint';
import { hexToHsl, mixColorsWeighted } from '@/lib/colorMath';
import { convexHull } from '@/lib/geometry';
import { renderBlendFill } from '@/lib/blendRenderer';
import { VALIDATED_PAIRS } from '@/data/validatedMixes';

interface DrawGamutOptions {
  paintState: PaintState[];
  rotationDeg: number;
  flipH: boolean;
  flipV: boolean;
  selection: number[];
  blendWeights: number[];
  mixData: Record<string, MixDatum>;
  validatedSet: Set<string>;
}

/**
 * Draw the full gamut visualization. Pure function — no DOM queries.
 * Returns paint positions for hit testing.
 */
export function drawGamut(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: DrawGamutOptions,
): PaintPosition[] {
  const {
    paintState,
    rotationDeg,
    flipH,
    flipV,
    selection,
    blendWeights,
  } = opts;

  const cx = w / 2;
  const cy = h / 2;
  const radius = w * 0.42;
  const S = w / 1040;

  ctx.clearRect(0, 0, w, h);

  function transformAngle(deg: number): number {
    let a = deg + rotationDeg;
    if (flipH) a = -a;
    if (flipV) a = 180 - a;
    return a;
  }

  // Color wheel background
  for (let a = 0; a < 360; a++) {
    const t = (transformAngle(a) * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, t, t + Math.PI / 180 + 0.01);
    ctx.closePath();
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, `hsla(${a},10%,88%,0.25)`);
    grad.addColorStop(0.7, `hsla(${a},55%,60%,0.1)`);
    grad.addColorStop(1, `hsla(${a},70%,50%,0.15)`);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  // Circle outline + crosshair
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  ctx.lineWidth = 1 * S;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 8 * S, cy);
  ctx.lineTo(cx + 8 * S, cy);
  ctx.moveTo(cx, cy - 8 * S);
  ctx.lineTo(cx, cy + 8 * S);
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 1 * S;
  ctx.stroke();

  function hueToPos(hue: number, sat: number) {
    const rad = (transformAngle(hue - 90) * Math.PI) / 180;
    const dist = radius * Math.min(sat * 1.2, 0.95);
    return { x: cx + Math.cos(rad) * dist, y: cy + Math.sin(rad) * dist };
  }

  // Compute paint positions
  const paintPos: PaintPosition[] = paintState.map((p, i) => {
    const hs = hexToHsl(p.hex);
    const pos = hueToPos(hs.h, hs.s);
    return { ...pos, idx: i, hue: hs.h, sat: hs.s, enabled: p.enabled };
  });

  // Convex hull of enabled paints
  const enabledPos = paintPos.filter((p) => p.enabled);
  if (enabledPos.length > 2) {
    const hull = convexHull(enabledPos);
    ctx.beginPath();
    ctx.moveTo(hull[0].x, hull[0].y);
    hull.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.fillStyle = 'rgba(74,103,65,0.06)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(74,103,65,0.25)';
    ctx.lineWidth = 2 * S;
    ctx.setLineDash([6 * S, 6 * S]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Blend fill for 2+ selected paints
  if (selection.length >= 2) {
    const blendPos = selection.map((idx) => paintPos[idx]).filter(Boolean);
    const blendHexes = selection.map((idx) => paintState[idx].hex);
    if (blendPos.length >= 2) {
      renderBlendFill(ctx, {
        blendPositions: blendPos,
        blendHexes,
        canvasWidth: w,
        canvasHeight: h,
        scaleFactor: S,
      });
    }
  }

  // Validated mix lines
  const nameToIdx = (n: string) => paintState.findIndex((p) => p.name === n);
  VALIDATED_PAIRS.forEach(([na, nb]) => {
    const ai = nameToIdx(na);
    const bi = nameToIdx(nb);
    if (ai >= 0 && bi >= 0 && paintState[ai].enabled && paintState[bi].enabled) {
      ctx.beginPath();
      ctx.moveTo(paintPos[ai].x, paintPos[ai].y);
      ctx.lineTo(paintPos[bi].x, paintPos[bi].y);
      ctx.strokeStyle = 'rgba(74,103,65,0.1)';
      ctx.lineWidth = 1 * S;
      ctx.stroke();
    }
  });

  // Gap zone indicators
  const gapZones = [
    { h: 25, s: 0.5, label: 'Earth tones' },
    { h: 197, s: 0.4, label: 'Sky blue' },
    { h: 240, s: 0.15, label: 'Deep darks' },
    { h: 40, s: 0.25, label: 'Muted tones' },
    { h: 174, s: 0.65, label: 'Turquoise' },
  ];
  gapZones.forEach((gz) => {
    const pos = hueToPos(gz.h, gz.s);
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 22 * S, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(180,80,80,0.25)';
    ctx.lineWidth = 2 * S;
    ctx.setLineDash([3 * S, 3 * S]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(180,80,80,0.5)';
    ctx.font = `bold ${Math.round(11 * S)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(gz.label, pos.x, pos.y + 32 * S);
  });

  // Paint dots
  const selectionSet = new Set(selection);
  paintPos.forEach((pos, i) => {
    const p = paintState[i];
    const isSelected = selectionSet.has(i);
    if (p.enabled) {
      // Selection ring
      if (isSelected) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 18 * S, 0, Math.PI * 2);
        ctx.strokeStyle = '#6b3fa0';
        ctx.lineWidth = 3 * S;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 18 * S, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 1 * S;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 14 * S, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 11 * S, 0, Math.PI * 2);
      ctx.fillStyle = p.hex;
      ctx.fill();
      ctx.strokeStyle = isSelected ? 'rgba(107,63,160,0.4)' : 'rgba(0,0,0,0.2)';
      ctx.lineWidth = 2 * S;
      ctx.stroke();
      ctx.fillStyle = '#444';
      ctx.font = `${Math.round(12 * S)}px Georgia`;
      ctx.textAlign = 'center';
      const ly = pos.y < cy ? pos.y - 20 * S : pos.y + 26 * S;
      ctx.fillText(p.name.split(' ').slice(0, 2).join(' '), pos.x, ly);
    } else {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 6 * S, 0, Math.PI * 2);
      ctx.fillStyle = p.hex;
      ctx.globalAlpha = 0.25;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.1)';
      ctx.lineWidth = 1 * S;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  });

  // Blend marker dot — shows current mix position on the wheel
  if (selection.length >= 2) {
    const selPositions = selection.map((idx) => paintPos[idx]);
    const weights = blendWeights.length === selection.length ? blendWeights : selection.map(() => 1);
    const totalW = weights.reduce((a, b) => a + b, 0) || 1;
    const nw = weights.map((w) => w / totalW);

    // Compute mixed color and marker position (weighted centroid of paint positions)
    const hexes = selection.map((idx) => paintState[idx].hex);
    const mhex = mixColorsWeighted(hexes, weights);
    const markerPos = {
      x: selPositions.reduce((sum, sp, i) => sum + sp.x * nw[i], 0),
      y: selPositions.reduce((sum, sp, i) => sum + sp.y * nw[i], 0),
    };

    // Draw lines from each selected paint to the marker
    selPositions.forEach((sp) => {
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(markerPos.x, markerPos.y);
      ctx.strokeStyle = 'rgba(107,63,160,0.25)';
      ctx.lineWidth = 2 * S;
      ctx.stroke();
    });

    // Draw the marker dot
    ctx.beginPath();
    ctx.arc(markerPos.x, markerPos.y, 14 * S, 0, Math.PI * 2);
    ctx.fillStyle = mhex;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4 * S;
    ctx.stroke();
    ctx.strokeStyle = '#6b3fa0';
    ctx.lineWidth = 2 * S;
    ctx.stroke();

    // Label with weight percentages for 3+
    if (selection.length > 2) {
      ctx.fillStyle = '#6b3fa0';
      ctx.font = `bold ${Math.round(10 * S)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(nw.map((w) => Math.round(w * 100) + '%').join(' · '), markerPos.x, markerPos.y + 22 * S);
    }
  }

  return paintPos;
}
