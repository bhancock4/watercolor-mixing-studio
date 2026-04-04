import { useState } from 'react';
import { useWatercolorStore } from '@/hooks/usePaintStore';

export function GamutControls() {
  const [open, setOpen] = useState(false);
  const gamut = useWatercolorStore((s) => s.gamut);
  const selection = useWatercolorStore((s) => s.selection);
  const toggleFlipH = useWatercolorStore((s) => s.toggleFlipH);
  const toggleFlipV = useWatercolorStore((s) => s.toggleFlipV);
  const resetGamut = useWatercolorStore((s) => s.resetGamut);
  const clearSelection = useWatercolorStore((s) => s.clearSelection);

  const btn =
    'w-full px-2 py-1.5 border border-border rounded-lg bg-warm-white font-sans text-[10px] text-text-muted cursor-pointer transition-all duration-150 hover:border-purple-mist hover:text-purple hover:bg-purple-wash text-center';
  const btnActive =
    'w-full px-2 py-1.5 border rounded-lg font-sans text-[10px] cursor-pointer transition-all duration-150 bg-purple-light text-purple-deep border-purple-mist font-medium text-center';

  return (
    <div className="relative w-[36px] shrink-0">
      {/* Gear toggle */}
      <button
        onClick={() => setOpen((o) => !o)}
        className={`w-[36px] h-[36px] rounded-full border flex items-center justify-center cursor-pointer transition-all duration-150 text-sm ${
          open
            ? 'bg-purple-light border-purple-mist text-purple-deep'
            : 'bg-warm-white border-border text-text-muted hover:border-purple-mist hover:text-purple'
        }`}
        title="Wheel settings"
      >
        <span className="text-xl leading-none">⚙</span>
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute top-10 left-0 z-20 w-[80px] flex flex-col gap-1 p-1.5 bg-warm-white border border-border rounded-xl shadow-[0_4px_16px_rgba(61,34,88,0.1)]">
          <button className={gamut.flipH ? btnActive : btn} onClick={toggleFlipH}>
            Flip &#8596;
          </button>
          <button className={gamut.flipV ? btnActive : btn} onClick={toggleFlipV}>
            Flip &#8597;
          </button>
          <button className={btn} onClick={() => { resetGamut(); setOpen(false); }}>
            Reset
          </button>
          {selection.length > 0 && (
            <>
              <div className="gold-accent my-0.5" />
              <button
                className="w-full px-1 py-1.5 border rounded-lg font-sans text-[9px] cursor-pointer transition-all duration-150 bg-gold-wash text-gold-dark border-gold-light/50 hover:bg-gold-light/30 font-medium text-center"
                onClick={() => { clearSelection(); setOpen(false); }}
              >
                Clear ({selection.length})
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
