import type { PaletteWithItems } from '@/types/library';

interface Props {
  palette: PaletteWithItems;
  expanded: boolean;
  onToggle: () => void;
}

export function PaletteCard({ palette, expanded, onToggle }: Props) {
  return (
    <button
      onClick={onToggle}
      className={`w-full text-left card transition-all duration-200 cursor-pointer ${
        expanded ? 'ring-2 ring-purple/30' : 'hover:shadow-[0_2px_12px_rgba(124,77,171,0.15)]'
      }`}
    >
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-[15px] font-display font-semibold text-purple">
            {palette.name}
          </h3>
          <span className="text-[10px] text-text-muted font-sans">
            {palette.items.length} {palette.items.length === 1 ? 'color' : 'colors'}
          </span>
        </div>

        {palette.description && (
          <p className="text-[12px] text-text-muted font-sans mb-3 line-clamp-2">
            {palette.description}
          </p>
        )}

        {/* Color swatch grid */}
        {palette.items.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {palette.items.slice(0, 12).map((item) => (
              <div
                key={item.id}
                className="w-20 h-24 rounded-lg border border-black/5 shrink-0 shadow-sm"
                style={{ backgroundColor: item.hex }}
                title={item.name}
              />
            ))}
            {palette.items.length > 12 && (
              <div className="w-20 h-24 rounded-lg border border-border bg-cream flex items-center justify-center text-[11px] text-text-muted font-sans shrink-0">
                +{palette.items.length - 12}
              </div>
            )}
          </div>
        ) : (
          <div className="text-[11px] text-text-muted font-sans italic">
            No colors added yet
          </div>
        )}
      </div>
    </button>
  );
}
