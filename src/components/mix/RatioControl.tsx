import { useState, useEffect, useCallback } from 'react';
import { useWatercolorStore } from '@/hooks/usePaintStore';
import { getMixKey } from '@/lib/colorMath';

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function sliderToRatioText(val: number): [string, string] {
  if (val === 0) return ['1', '0'];
  if (val === 100) return ['0', '1'];
  const a = 100 - val;
  const b = val;
  const g = gcd(a, b);
  return [String(a / g), String(b / g)];
}

export function RatioControl() {
  const selection = useWatercolorStore((s) => s.selection);
  const paintState = useWatercolorStore((s) => s.paintState);
  const mixData = useWatercolorStore((s) => s.mixData);
  const setRatio = useWatercolorStore((s) => s.setRatio);
  const setBlendWeights = useWatercolorStore((s) => s.setBlendWeights);

  if (selection.length !== 2) return null;

  const [idxA, idxB] = selection;
  const paintA = paintState[idxA];
  const paintB = paintState[idxB];
  if (!paintA?.enabled || !paintB?.enabled) return null;

  const key = getMixKey(idxA, idxB);
  const ratio = mixData[key]?.ratio ?? 50;

  const [inputA, setInputA] = useState('1');
  const [inputB, setInputB] = useState('1');

  useEffect(() => {
    const [a, b] = sliderToRatioText(Math.round(ratio));
    setInputA(a);
    setInputB(b);
    // Sync blendWeights so the wheel marker tracks the ratio
    setBlendWeights([100 - Math.round(ratio), Math.round(ratio)]);
  }, [ratio, setBlendWeights]);

  const applyRatio = useCallback(
    (newRatio: number) => {
      const r = Math.round(newRatio);
      setRatio(key, r);
      setBlendWeights([100 - r, r]);
    },
    [key, setRatio, setBlendWeights],
  );

  const handleTextInput = useCallback(() => {
    const a = parseFloat(inputA) || 0;
    const b = parseFloat(inputB) || 0;
    if (a + b <= 0) return;
    applyRatio((b / (a + b)) * 100);
  }, [inputA, inputB, applyRatio]);

  return (
    <div className="card card-accent px-5 py-4">
      <h3 className="text-[14px] font-display font-semibold text-purple mb-3">
        Mixing Ratio
      </h3>
      <div className="flex items-center gap-2.5">
        <div
          className="w-5 h-5 rounded-full border-2 border-white shadow-[0_1px_4px_rgba(0,0,0,0.15)] shrink-0"
          style={{ backgroundColor: paintA.hex }}
        />
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(ratio)}
          onChange={(e) => applyRatio(parseInt(e.target.value))}
          className="ratio-slider flex-1"
          style={{
            background: `linear-gradient(to right, ${paintA.hex}, ${paintB.hex})`,
          }}
        />
        <div
          className="w-5 h-5 rounded-full border-2 border-white shadow-[0_1px_4px_rgba(0,0,0,0.15)] shrink-0"
          style={{ backgroundColor: paintB.hex }}
        />
      </div>
      <div className="flex items-center justify-center gap-1.5 mt-2.5 font-sans">
        <input
          type="text"
          className="w-10 text-center text-[13px] font-sans border border-border rounded-md px-1 py-1 text-text-light bg-cream focus:outline-2 focus:outline-purple focus:border-purple"
          value={inputA}
          onChange={(e) => setInputA(e.target.value)}
          onBlur={handleTextInput}
          onKeyDown={(e) => e.key === 'Enter' && handleTextInput()}
        />
        <span className="text-sm text-purple-mist font-light">:</span>
        <input
          type="text"
          className="w-10 text-center text-[13px] font-sans border border-border rounded-md px-1 py-1 text-text-light bg-cream focus:outline-2 focus:outline-purple focus:border-purple"
          value={inputB}
          onChange={(e) => setInputB(e.target.value)}
          onBlur={handleTextInput}
          onKeyDown={(e) => e.key === 'Enter' && handleTextInput()}
        />
      </div>
      <div className="flex justify-between text-[11px] text-text-muted mt-1.5 font-sans">
        <span>{paintA.name.split(' ')[0]}</span>
        <span>{paintB.name.split(' ')[0]}</span>
      </div>
    </div>
  );
}
