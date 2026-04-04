import { useWatercolorStore } from '@/hooks/usePaintStore';
import { mixColors, mixColorsWeighted, diluteWithWater, getMixKey } from '@/lib/colorMath';

const SWATCH_SIZE = 'w-[160px] h-[160px]';
const SWATCH_GLOW = 'absolute inset-[-8px] rounded-full opacity-15 blur-xl';
const SWATCH_CIRCLE = `relative ${SWATCH_SIZE} rounded-full border-4 border-white shadow-[0_6px_30px_rgba(0,0,0,0.12),inset_0_2px_10px_rgba(0,0,0,0.06)] transition-colors duration-300`;

function Swatch({ color }: { color: string }) {
  return (
    <div className={`relative mx-auto mb-4 ${SWATCH_SIZE}`}>
      <div className={SWATCH_GLOW} style={{ backgroundColor: color }} />
      <div className={SWATCH_CIRCLE} style={{ backgroundColor: color }} />
    </div>
  );
}

function WaterSlider() {
  const waterRatio = useWatercolorStore((s) => s.waterRatio);
  const setWaterRatio = useWatercolorStore((s) => s.setWaterRatio);
  return (
    <div className="mt-3 px-1">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] font-sans text-text-muted">Water Dilution</span>
        <span className="text-[11px] font-sans font-medium text-purple">{waterRatio}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={90}
        value={waterRatio}
        onChange={(e) => setWaterRatio(parseInt(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, #8b7355, #f5f0e8)`,
        }}
      />
    </div>
  );
}

export function MixPreview() {
  const selection = useWatercolorStore((s) => s.selection);
  const blendWeights = useWatercolorStore((s) => s.blendWeights);
  const paintState = useWatercolorStore((s) => s.paintState);
  const mixData = useWatercolorStore((s) => s.mixData);
  const waterRatio = useWatercolorStore((s) => s.waterRatio);

  if (selection.length === 0) {
    return (
      <div className="card text-center px-4 py-10">
        <div className={`relative mx-auto mb-4 ${SWATCH_SIZE}`}>
          <div className={`${SWATCH_SIZE} rounded-full border-4 border-dashed border-purple-mist/40 mx-auto flex items-center justify-center`}>
            <span className="text-purple-mist text-3xl">◆</span>
          </div>
        </div>
        <div className="text-text-muted italic text-sm font-display">
          Select paints to begin mixing
        </div>
      </div>
    );
  }

  if (selection.length === 1) {
    const paint = paintState[selection[0]];
    const displayHex = diluteWithWater(paint.hex, waterRatio / 100);
    return (
      <div className="card card-accent text-center px-4 py-5">
        <Swatch color={displayHex} />
        <div className="text-base font-display font-medium text-text">{paint.name}</div>
        <div className="text-[11px] text-gold-dark mt-1 font-sans tracking-wide">select another to mix</div>
        <WaterSlider />
      </div>
    );
  }

  // 2 paints
  if (selection.length === 2) {
    const [idxA, idxB] = selection;
    const paintA = paintState[idxA];
    const paintB = paintState[idxB];
    const key = getMixKey(idxA, idxB);
    const data = mixData[key] ?? {};
    const ratio = data.ratio ?? 50;
    const hex = mixColors(paintA.hex, paintB.hex, ratio / 100);
    const displayHex = diluteWithWater(hex, waterRatio / 100);

    return (
      <div className="card card-accent text-center px-4 py-5">
        <Swatch color={displayHex} />
        <div className="text-sm text-text-light mb-0.5 leading-snug font-sans">
          <span className="font-medium text-text">{paintA.name}</span>
          <span className="text-gold mx-2">+</span>
          <span className="font-medium text-text">{paintB.name}</span>
        </div>
        <div className="font-mono text-sm text-purple-mist mt-2 tracking-wider">
          {displayHex.toUpperCase()}
        </div>
        {data.note && (
          <div className="text-sm text-gold-dark italic mt-1 font-display">
            &ldquo;{data.note}&rdquo;
          </div>
        )}
        <WaterSlider />
      </div>
    );
  }

  // 3+ paints
  const selectedPaints = selection.map((i) => paintState[i]);
  const hexes = selectedPaints.map((p) => p.hex);
  const weights = blendWeights.length === selection.length ? blendWeights : selection.map(() => 1);
  const totalW = weights.reduce((a, b) => a + b, 0) || 1;
  const nw = weights.map((w) => w / totalW);
  const hex = mixColorsWeighted(hexes, weights);
  const displayHex = diluteWithWater(hex, waterRatio / 100);

  return (
    <div className="card card-accent text-center px-4 py-5">
      <Swatch color={displayHex} />
      <div className="text-sm text-text-light mb-0.5 leading-relaxed font-sans">
        {selectedPaints.map((p, i) => (
          <span key={selection[i]}>
            {i > 0 && <span className="text-gold mx-1">+</span>}
            <span className="font-medium text-text">{p.name.split(' ').slice(0, 2).join(' ')}</span>
          </span>
        ))}
      </div>
      <div className="font-mono text-sm text-purple-mist mt-2 tracking-wider">
        {displayHex.toUpperCase()}
      </div>
      <WaterSlider />
      <div className="text-[11px] text-gold-dark mt-2 font-sans">
        drag the marker on the wheel to adjust blend
      </div>
      {/* Per-paint weight bars */}
      <div className="mt-3 space-y-1.5 text-left">
        {selectedPaints.map((p, i) => (
          <div key={selection[i]} className="flex items-center gap-2 text-[11px]">
            <span
              className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0 shadow-sm"
              style={{ backgroundColor: p.hex }}
            />
            <span className="truncate flex-1 text-text-light font-sans">{p.name.split(' ').slice(0, 2).join(' ')}</span>
            <div className="w-16 h-1.5 rounded-full bg-purple-light overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-purple to-gold" style={{ width: `${Math.round(nw[i] * 100)}%` }} />
            </div>
            <span className="text-purple font-semibold w-8 text-right font-sans">
              {Math.round(nw[i] * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
