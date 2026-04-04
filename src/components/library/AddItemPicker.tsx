import { useState } from 'react';
import { useColorLibrary } from '@/hooks/useColorLibrary';
import { useWatercolorStore } from '@/hooks/usePaintStore';
import type { PaletteWithItems } from '@/types/library';

interface Props {
  palette: PaletteWithItems;
  onClose: () => void;
}

export function AddItemPicker({ palette, onClose }: Props) {
  const { colors, addPaletteItem } = useColorLibrary();
  const paintState = useWatercolorStore((s) => s.paintState);
  const [tab, setTab] = useState<'colors' | 'paints'>('colors');

  // Filter out items already in the palette
  const existingColorIds = new Set(palette.items.filter((i) => i.custom_color_id).map((i) => i.custom_color_id));
  const existingPaintIndices = new Set(palette.items.filter((i) => i.paint_index != null).map((i) => i.paint_index));

  const availableColors = colors.filter((c) => !existingColorIds.has(c.id));
  const availablePaints = paintState
    .map((p, i) => ({ ...p, index: i }))
    .filter((p) => p.enabled && !existingPaintIndices.has(p.index));

  const handleAddColor = async (colorId: string) => {
    await addPaletteItem(palette.id, { custom_color_id: colorId });
  };

  const handleAddPaint = async (paintIndex: number) => {
    await addPaletteItem(palette.id, { paint_index: paintIndex });
  };

  const tabBtn = (id: 'colors' | 'paints', label: string) => (
    <button
      onClick={() => setTab(id)}
      className={`px-3 py-1.5 text-[11px] font-sans cursor-pointer transition-colors rounded-t-lg ${
        tab === id
          ? 'bg-warm-white text-purple font-medium border border-border border-b-warm-white -mb-px'
          : 'text-text-muted hover:text-purple'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="mt-3 border border-border rounded-xl bg-cream overflow-hidden">
      <div className="flex items-center justify-between px-3 pt-2">
        <div className="flex gap-1">
          {tabBtn('colors', `My Colors (${availableColors.length})`)}
          {tabBtn('paints', `Tube Paints (${availablePaints.length})`)}
        </div>
        <button
          onClick={onClose}
          className="text-[11px] text-text-muted hover:text-purple font-sans cursor-pointer px-2"
        >
          Done
        </button>
      </div>

      <div className="bg-warm-white border-t border-border max-h-48 overflow-y-auto p-2 space-y-0.5">
        {tab === 'colors' && (
          availableColors.length === 0 ? (
            <div className="text-[11px] text-text-muted font-sans text-center py-4">
              {colors.length === 0 ? 'No custom colors saved yet' : 'All custom colors are already in this palette'}
            </div>
          ) : (
            availableColors.map((color) => (
              <button
                key={color.id}
                onClick={() => handleAddColor(color.id)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-purple-wash/30 cursor-pointer transition-colors text-left"
              >
                <span
                  className="w-5 h-5 rounded-full border border-black/10 shrink-0"
                  style={{ backgroundColor: color.hex }}
                />
                <span className="text-[12px] font-sans text-text-light truncate">{color.name}</span>
              </button>
            ))
          )
        )}

        {tab === 'paints' && (
          availablePaints.length === 0 ? (
            <div className="text-[11px] text-text-muted font-sans text-center py-4">
              All enabled paints are already in this palette
            </div>
          ) : (
            availablePaints.map((paint) => (
              <button
                key={paint.index}
                onClick={() => handleAddPaint(paint.index)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-purple-wash/30 cursor-pointer transition-colors text-left"
              >
                <span
                  className="w-5 h-5 rounded-full border border-black/10 shrink-0"
                  style={{ backgroundColor: paint.hex }}
                />
                <span className="text-[12px] font-sans text-text-light truncate">{paint.name}</span>
                <span className="text-[10px] text-text-muted font-sans ml-auto shrink-0">{paint.pigment}</span>
              </button>
            ))
          )
        )}
      </div>
    </div>
  );
}
