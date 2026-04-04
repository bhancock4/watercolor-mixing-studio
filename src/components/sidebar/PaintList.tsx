import { useState } from 'react';
import { useWatercolorStore } from '@/hooks/usePaintStore';
import { PAINT_GROUPS } from '@/types/paint';
import type { PaintGroup } from '@/types/paint';

export function PaintList() {
  const paintState = useWatercolorStore((s) => s.paintState);
  const selection = useWatercolorStore((s) => s.selection);
  const togglePaint = useWatercolorStore((s) => s.togglePaint);
  const toggleSelection = useWatercolorStore((s) => s.toggleSelection);
  const addCustomPaint = useWatercolorStore((s) => s.addCustomPaint);
  const [showAdd, setShowAdd] = useState(false);
  const [addName, setAddName] = useState('');
  const [addHex, setAddHex] = useState('#808080');
  const [addPigment, setAddPigment] = useState('');
  const [addGroup, setAddGroup] = useState<PaintGroup>('Yellows');

  const selectionSet = new Set(selection);

  const handleAddPaint = () => {
    if (!addName.trim()) return;
    addCustomPaint({
      name: addName.trim(),
      hex: addHex,
      pigment: addPigment.trim() || '—',
      group: addGroup,
    });
    setAddName('');
    setAddHex('#808080');
    setAddPigment('');
    setShowAdd(false);
  };

  return (
    <div className="flex-1 overflow-y-auto min-h-0">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[15px] font-display font-semibold text-purple">
          Paint Collection
        </h3>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="text-[11px] font-sans text-gold-dark hover:text-purple cursor-pointer"
        >
          {showAdd ? 'Cancel' : '+ Add Paint'}
        </button>
      </div>

      {showAdd && (
        <div className="card card-accent p-3 mb-3 space-y-2">
          <input
            type="text"
            value={addName}
            onChange={(e) => setAddName(e.target.value)}
            placeholder="Paint name"
            autoFocus
            className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-cream text-[12px] font-sans text-text-light focus:outline-2 focus:outline-purple focus:border-purple"
          />
          <div className="flex gap-2">
            <div className="flex items-center gap-1.5 flex-1">
              <input
                type="color"
                value={addHex}
                onChange={(e) => setAddHex(e.target.value)}
                className="w-7 h-7 rounded border border-border cursor-pointer"
              />
              <input
                type="text"
                value={addHex}
                onChange={(e) => setAddHex(e.target.value)}
                className="w-20 px-2 py-1.5 rounded-lg border border-border bg-cream text-[11px] font-mono text-text-light focus:outline-2 focus:outline-purple"
              />
            </div>
            <input
              type="text"
              value={addPigment}
              onChange={(e) => setAddPigment(e.target.value)}
              placeholder="Pigment (opt.)"
              className="w-24 px-2 py-1.5 rounded-lg border border-border bg-cream text-[11px] font-sans text-text-light focus:outline-2 focus:outline-purple"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={addGroup}
              onChange={(e) => setAddGroup(e.target.value as PaintGroup)}
              className="flex-1 px-2 py-1.5 rounded-lg border border-border bg-cream text-[11px] font-sans text-text-light focus:outline-2 focus:outline-purple"
            >
              {PAINT_GROUPS.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <button
              onClick={handleAddPaint}
              disabled={!addName.trim()}
              className="px-3 py-1.5 rounded-lg font-sans text-[11px] font-medium cursor-pointer transition-all bg-gradient-to-r from-purple to-purple-deep text-white hover:shadow-[0_2px_12px_rgba(124,77,171,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add
            </button>
          </div>
        </div>
      )}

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
                    className={`flex items-center gap-1.5 text-[11px] font-sans px-1.5 py-1 rounded-lg transition-all duration-100
                      ${!isEnabled ? 'opacity-45 text-text-muted' : 'text-text-light'}
                      ${isSelected ? 'bg-purple-light/70 shadow-sm' : ''}
                    `}
                  >
                    {/* Checkbox — toggles enabled/in-collection */}
                    <button
                      onClick={(e) => { e.stopPropagation(); togglePaint(paint.index); }}
                      className="shrink-0 cursor-pointer"
                      title={isEnabled ? 'Remove from collection' : 'Add to collection'}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[9px] text-white transition-all duration-150 ${
                          isEnabled
                            ? 'bg-purple border-[1.5px] border-purple shadow-sm'
                            : 'border-[1.5px] border-purple-mist/40 bg-transparent'
                        }`}
                      >
                        {isEnabled && '\u2713'}
                      </span>
                    </button>

                    {/* Paint swatch + name — click to select for blending */}
                    <button
                      onClick={() => isEnabled && toggleSelection(paint.index)}
                      className={`flex items-center gap-1.5 flex-1 min-w-0 ${isEnabled ? 'cursor-pointer hover:bg-purple-wash rounded px-0.5 -mx-0.5' : 'cursor-default'}`}
                      disabled={!isEnabled}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/8 shrink-0 shadow-sm"
                        style={{ backgroundColor: paint.hex }}
                      />
                      <span className={`truncate ${isSelected ? 'font-medium text-purple-deep' : ''}`}>
                        {paint.name}
                      </span>
                    </button>

                    <span className="text-purple-mist text-[9px] ml-auto shrink-0">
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
