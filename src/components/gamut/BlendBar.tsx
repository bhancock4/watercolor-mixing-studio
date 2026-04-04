import { useWatercolorStore } from '@/hooks/usePaintStore';

export function BlendBar() {
  const selection = useWatercolorStore((s) => s.selection);
  const paintState = useWatercolorStore((s) => s.paintState);
  const toggleSelection = useWatercolorStore((s) => s.toggleSelection);

  if (selection.length === 0) return null;

  return (
    <div className="flex flex-wrap justify-center items-center gap-2 mt-2 px-3 py-2 bg-purple-wash border border-purple-mist/30 rounded-xl text-xs font-sans">
      <span className="text-purple-deep font-medium text-[11px]">Selected:</span>
      {selection.map((idx) => {
        const paint = paintState[idx];
        return (
          <span
            key={idx}
            className="inline-flex items-center gap-1.5 bg-white border border-purple-mist/40 rounded-full px-2.5 py-1 text-[11px] text-text-light shadow-sm"
          >
            <span
              className="w-3 h-3 rounded-full border border-black/10 shrink-0 shadow-sm"
              style={{ backgroundColor: paint.hex }}
            />
            {paint.name.split(' ').slice(0, 2).join(' ')}
            <span
              className="ml-0.5 cursor-pointer text-purple-mist font-bold text-[13px] hover:text-purple transition-colors"
              onClick={() => toggleSelection(idx)}
            >
              &times;
            </span>
          </span>
        );
      })}
    </div>
  );
}
