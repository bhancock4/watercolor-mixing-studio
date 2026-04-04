import { useWatercolorStore } from '@/hooks/usePaintStore';
import { PAINT_GROUPS } from '@/types/paint';

export function PaintList() {
  const paintState = useWatercolorStore((s) => s.paintState);
  const selection = useWatercolorStore((s) => s.selection);
  const togglePaint = useWatercolorStore((s) => s.togglePaint);
  const toggleSelection = useWatercolorStore((s) => s.toggleSelection);

  const selectionSet = new Set(selection);

  const handleClick = (index: number) => {
    if (paintState[index].enabled) {
      toggleSelection(index);
    } else {
      togglePaint(index);
    }
  };

  const handleRightClick = (e: React.MouseEvent, index: number) => {
    e.preventDefault();
    togglePaint(index);
  };

  return (
    <div className="flex-1 overflow-y-auto min-h-0">
      <h3 className="text-[15px] font-display font-semibold text-purple mb-2">
        Paint Collection
      </h3>
      {PAINT_GROUPS.map((group) => {
        const paints = paintState
          .map((p, i) => ({ ...p, index: i }))
          .filter((p) => p.group === group);
        if (paints.length === 0) return null;

        return (
          <div key={group}>
            <div className="text-[9px] uppercase tracking-[0.15em] text-purple-mist font-sans font-medium mt-3 mb-1 pb-0.5 border-b border-border">
              {group}
            </div>
            <ul className="list-none flex flex-col gap-px">
              {paints.map((paint) => {
                const isSelected = selectionSet.has(paint.index);
                const isEnabled = paint.enabled;

                return (
                  <li
                    key={paint.index}
                    className={`flex items-center gap-1.5 text-[11px] font-sans px-1.5 py-1 rounded-lg cursor-pointer transition-all duration-100
                      ${!isEnabled ? 'opacity-35 text-text-muted' : 'text-text-light'}
                      ${isSelected ? 'bg-purple-light/70 shadow-sm' : 'hover:bg-purple-wash'}
                    `}
                    onClick={() => handleClick(paint.index)}
                    onContextMenu={(e) => handleRightClick(e, paint.index)}
                    title={isEnabled ? 'Click to select, right-click to disable' : 'Click to enable'}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded shrink-0 flex items-center justify-center text-[9px] text-white transition-all duration-150 ${
                        isSelected
                          ? 'bg-purple border-purple border-[1.5px] shadow-sm'
                          : isEnabled
                            ? 'bg-purple-mist/60 border-purple-mist/60 border-[1.5px]'
                            : 'border-[1.5px] border-purple-mist/30'
                      }`}
                    >
                      {(isEnabled || isSelected) && '\u2713'}
                    </span>
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/8 shrink-0 shadow-sm"
                      style={{ backgroundColor: paint.hex }}
                    />
                    <span className={isSelected ? 'font-medium text-purple-deep' : ''}>{paint.name}</span>
                    {paint.owned && (
                      <span className="text-[7px] bg-gold-wash text-gold-dark px-1 py-px rounded-full ml-1 font-medium tracking-wide uppercase">
                        owned
                      </span>
                    )}
                    <span className="text-purple-mist text-[9px] ml-auto">
                      {paint.pigment}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
