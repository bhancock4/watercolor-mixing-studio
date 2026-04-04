import { useWatercolorStore } from '@/hooks/usePaintStore';

export function WeightSliders() {
  const selection = useWatercolorStore((s) => s.selection);
  const blendWeights = useWatercolorStore((s) => s.blendWeights);
  const paintState = useWatercolorStore((s) => s.paintState);
  const setBlendWeights = useWatercolorStore((s) => s.setBlendWeights);

  if (selection.length < 3) return null;

  const weights = blendWeights.length === selection.length ? blendWeights : selection.map(() => 1);
  const totalW = weights.reduce((a, b) => a + b, 0) || 1;

  const handleChange = (idx: number, value: number) => {
    const newWeights = [...weights];
    newWeights[idx] = Math.max(1, value);
    setBlendWeights(newWeights);
  };

  return (
    <div className="card card-accent px-4 py-3">
      <h3 className="text-[14px] font-display font-semibold text-purple mb-2.5">
        Blend Weights
      </h3>
      <div className="space-y-2.5">
        {selection.map((paintIdx, i) => {
          const paint = paintState[paintIdx];
          const pct = Math.round((weights[i] / totalW) * 100);
          return (
            <div key={paintIdx} className="flex items-center gap-2.5">
              <span
                className="w-4 h-4 rounded-full border border-black/10 shrink-0 shadow-sm"
                style={{ backgroundColor: paint.hex }}
              />
              <span className="text-[11px] text-text-light w-18 truncate font-sans">
                {paint.name.split(' ').slice(0, 2).join(' ')}
              </span>
              <input
                type="range"
                min={1}
                max={100}
                value={Math.round(weights[i])}
                onChange={(e) => handleChange(i, parseInt(e.target.value))}
                className="weight-slider flex-1"
              />
              <span className="text-[11px] text-purple font-semibold w-8 text-right font-sans">
                {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
