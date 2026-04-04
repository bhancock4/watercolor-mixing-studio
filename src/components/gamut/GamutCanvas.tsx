import { useRef, useEffect, useCallback } from 'react';
import { useWatercolorStore } from '@/hooks/usePaintStore';
import { convexHull, clampToHull } from '@/lib/geometry';
import { drawGamut } from './drawGamut';
import type { PaintPosition } from '@/types/paint';

function computeIDW(clickX: number, clickY: number, positions: PaintPosition[]) {
  const weights: number[] = [];
  let totalW = 0;
  positions.forEach((sp) => {
    const dx = clickX - sp.x;
    const dy = clickY - sp.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const wt = dist < 1 ? 1000 : 1 / dist;
    weights.push(wt);
    totalW += wt;
  });
  return { weights, totalW };
}

export function GamutCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paintPositionsRef = useRef<PaintPosition[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const dragModeRef = useRef<'none' | 'rotate' | 'marker'>('none');
  const dragStateRef = useRef({
    dragStartAngle: 0,
    rotationAtDragStart: 0,
    downPos: null as { x: number; y: number } | null,
    velocity: 0,
    lastAngle: 0,
    lastTime: 0,
  });
  // Cache marker position for hit testing
  const markerPosRef = useRef<{ x: number; y: number } | null>(null);

  const paintState = useWatercolorStore((s) => s.paintState);
  const gamut = useWatercolorStore((s) => s.gamut);
  const selection = useWatercolorStore((s) => s.selection);
  const blendWeights = useWatercolorStore((s) => s.blendWeights);
  const mixData = useWatercolorStore((s) => s.mixData);
  const validatedSet = useWatercolorStore((s) => s.validatedSet);
  const setRotation = useWatercolorStore((s) => s.setRotation);
  const toggleSelection = useWatercolorStore((s) => s.toggleSelection);
  const setBlendWeights = useWatercolorStore((s) => s.setBlendWeights);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const positions = drawGamut(ctx, canvas.width, canvas.height, {
      paintState,
      rotationDeg: gamut.rotationDeg,
      flipH: gamut.flipH,
      flipV: gamut.flipV,
      selection,
      blendWeights,
      mixData,
      validatedSet,
    });
    paintPositionsRef.current = positions;

    // Cache marker position as weighted centroid of selected paint positions
    if (selection.length >= 2) {
      const weights = blendWeights.length === selection.length ? blendWeights : selection.map(() => 1);
      const totalW = weights.reduce((a, b) => a + b, 0) || 1;
      const nw = weights.map((w) => w / totalW);
      const selPositions = selection.map((idx) => paintPositionsRef.current[idx]);
      markerPosRef.current = {
        x: selPositions.reduce((sum, sp, i) => sum + sp.x * nw[i], 0),
        y: selPositions.reduce((sum, sp, i) => sum + sp.y * nw[i], 0),
      };
    } else {
      markerPosRef.current = null;
    }
  }, [paintState, gamut, selection, blendWeights, mixData, validatedSet]);

  useEffect(() => {
    draw();
  }, [draw]);

  const canvasXY = useCallback((e: MouseEvent | TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return { x: (clientX - rect.left) * sx, y: (clientY - rect.top) * sy };
  }, []);

  const canvasXYFromClient = useCallback((e: MouseEvent | Touch) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }, []);

  const angleFromCenter = useCallback((x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    return (Math.atan2(y - canvas.height / 2, x - canvas.width / 2) * 180) / Math.PI;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ds = dragStateRef.current;
    const store = useWatercolorStore.getState;

    const hitTestPaintDot = (x: number, y: number): number | null => {
      const hitR = 20 * (canvas.width / 1040);
      let bestIdx: number | null = null;
      let bestDist = Infinity;
      paintPositionsRef.current.forEach((pp) => {
        if (!store().paintState[pp.idx].enabled) return;
        const dx = x - pp.x;
        const dy = y - pp.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < hitR && dist < bestDist) {
          bestDist = dist;
          bestIdx = pp.idx;
        }
      });
      return bestIdx;
    };

    const hitTestMarker = (x: number, y: number): boolean => {
      const mp = markerPosRef.current;
      if (!mp) return false;
      const hitR = 20 * (canvas.width / 1040);
      const dx = x - mp.x;
      const dy = y - mp.y;
      return Math.sqrt(dx * dx + dy * dy) < hitR;
    };

    const onDown = (e: MouseEvent | TouchEvent) => {
      e.preventDefault();
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      ds.velocity = 0;
      const pos = canvasXY(e);
      ds.downPos = pos;

      // Check if dragging the blend marker
      if (store().selection.length >= 2 && hitTestMarker(pos.x, pos.y)) {
        dragModeRef.current = 'marker';
        canvas.style.cursor = 'move';
        return;
      }

      // Rotation drag (only when < 2 selected, otherwise wheel is locked)
      if (store().selection.length < 2) {
        dragModeRef.current = 'rotate';
        ds.dragStartAngle = angleFromCenter(pos.x, pos.y);
        ds.lastAngle = ds.dragStartAngle;
        ds.lastTime = performance.now();
        ds.rotationAtDragStart = store().gamut.rotationDeg;
        canvas.style.cursor = 'grabbing';
      } else {
        dragModeRef.current = 'none';
      }
    };

    const onMove = (e: MouseEvent | TouchEvent) => {
      const mode = dragModeRef.current;
      if (mode === 'none') return;
      e.preventDefault();

      if (mode === 'marker') {
        // Drag marker — clamp to hull, then compute IDW weights
        const pos = canvasXY(e);
        const sel = store().selection;
        const selPositions = sel.map((idx) => paintPositionsRef.current[idx]);
        const hullPts = selPositions.length >= 3
          ? convexHull(selPositions.map((p) => ({ x: p.x, y: p.y })))
          : selPositions.map((p) => ({ x: p.x, y: p.y }));
        const clamped = clampToHull(hullPts, pos.x, pos.y);
        const { weights, totalW } = computeIDW(clamped.x, clamped.y, selPositions);
        if (totalW > 0 && weights.length === sel.length) {
          setBlendWeights(weights);
        }
        return;
      }

      if (mode === 'rotate') {
        const pos = canvasXY(e);
        const ca = angleFromCenter(pos.x, pos.y);
        let delta = ca - ds.dragStartAngle;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        const { flipH } = store().gamut;
        setRotation(ds.rotationAtDragStart + (flipH ? -delta : delta));

        const now = performance.now();
        let ad = ca - ds.lastAngle;
        if (ad > 180) ad -= 360;
        if (ad < -180) ad += 360;
        const dt = now - ds.lastTime;
        if (dt > 0) ds.velocity = ((store().gamut.flipH ? -ad : ad) / dt) * 16;
        ds.lastAngle = ca;
        ds.lastTime = now;
      }
    };

    const onUp = (e: MouseEvent | TouchEvent) => {
      const mode = dragModeRef.current;
      dragModeRef.current = 'none';
      canvas.style.cursor = store().selection.length >= 2 ? 'crosshair' : 'grab';

      if (mode === 'marker') {
        // Marker drag ended — final position already set via onMove
        ds.downPos = null;
        return;
      }

      // Click detection (short click)
      if (ds.downPos) {
        let upPos: { x: number; y: number };
        if ('changedTouches' in e) {
          upPos = canvasXYFromClient(e.changedTouches[0]);
        } else {
          upPos = canvasXYFromClient(e as MouseEvent);
        }
        const dx = upPos.x - ds.downPos.x;
        const dy = upPos.y - ds.downPos.y;
        const moveThresh = 15 * (canvas.width / 1040);

        if (Math.sqrt(dx * dx + dy * dy) < moveThresh) {
          // Try paint dot hit
          const hitIdx = hitTestPaintDot(ds.downPos.x, ds.downPos.y);
          if (hitIdx !== null) {
            ds.downPos = null;
            toggleSelection(hitIdx);
            return;
          }

          // Try click-in-blend-area to set weights
          const sel = store().selection;
          if (sel.length >= 2) {
            const selPositions = sel.map((idx) => paintPositionsRef.current[idx]);
            const hullPts = selPositions.length >= 3
              ? convexHull(selPositions.map((p) => ({ x: p.x, y: p.y })))
              : selPositions.map((p) => ({ x: p.x, y: p.y }));
            const clamped = clampToHull(hullPts, ds.downPos.x, ds.downPos.y);
            const { weights, totalW } = computeIDW(clamped.x, clamped.y, selPositions);
            if (totalW > 0 && weights.length === sel.length) {
              ds.downPos = null;
              setBlendWeights(weights);
              return;
            }
          }
        }
      }
      ds.downPos = null;

      // Inertia (only for rotation mode)
      if (mode === 'rotate' && Math.abs(ds.velocity) > 0.2) {
        const coast = () => {
          ds.velocity *= 0.95;
          setRotation(store().gamut.rotationDeg + ds.velocity);
          if (Math.abs(ds.velocity) > 0.05) {
            animFrameRef.current = requestAnimationFrame(coast);
          } else {
            animFrameRef.current = null;
          }
        };
        animFrameRef.current = requestAnimationFrame(coast);
      }
    };

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: false });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);

    return () => {
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      canvas.removeEventListener('touchstart', onDown);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [canvasXY, canvasXYFromClient, angleFromCenter, setRotation, toggleSelection, setBlendWeights]);

  const cursorClass = selection.length >= 2 ? 'cursor-crosshair' : 'cursor-grab';

  return (
    <canvas
      ref={canvasRef}
      width={1600}
      height={1600}
      className={`w-full h-full ${cursorClass}`}
    />
  );
}
