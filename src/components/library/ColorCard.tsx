import { useState } from 'react';
import { ALL_PAINTS } from '@/data/paints';
import type { CustomColor } from '@/types/library';
import { useColorLibrary } from '@/hooks/useColorLibrary';

interface Props {
  color: CustomColor;
}

export function ColorCard({ color }: Props) {
  const { updateColor, deleteColor } = useColorLibrary();
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(color.name);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const paints = color.paint_indices.map((idx) => ALL_PAINTS[idx]).filter(Boolean);
  const totalRatio = color.ratios.reduce((a, b) => a + b, 0) || 1;

  const handleRename = () => {
    if (editName.trim() && editName.trim() !== color.name) {
      updateColor(color.id, { name: editName.trim() });
    }
    setEditing(false);
  };

  const handleDelete = () => {
    if (confirmDelete) {
      deleteColor(color.id);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  return (
    <div className="card card-accent group relative">
      {/* Swatch */}
      <div
        className="w-full aspect-square rounded-t-lg"
        style={{ backgroundColor: color.hex }}
      />

      <div className="p-3 space-y-2">
        {/* Name */}
        {editing ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => e.key === 'Enter' && handleRename()}
            autoFocus
            className="w-full text-[13px] font-display font-semibold text-purple border border-border rounded px-1.5 py-0.5 bg-cream focus:outline-2 focus:outline-purple"
          />
        ) : (
          <h4
            className="text-[13px] font-display font-semibold text-purple truncate cursor-pointer hover:text-purple-deep"
            onClick={() => { setEditing(true); setEditName(color.name); }}
            title="Click to rename"
          >
            {color.name}
          </h4>
        )}

        {/* Hex */}
        <div className="text-[10px] text-text-muted font-sans uppercase">
          {color.hex.toUpperCase()}
        </div>

        {/* Component paints */}
        <div className="space-y-1">
          {paints.map((paint, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                style={{ backgroundColor: paint.hex }}
              />
              <span className="text-[10px] text-text-light font-sans truncate flex-1">
                {paint.name.split(' ').slice(0, 2).join(' ')}
              </span>
              <span className="text-[10px] text-text-muted font-sans">
                {Math.round((color.ratios[i] / totalRatio) * 100)}%
              </span>
            </div>
          ))}
        </div>

        {/* Water dilution */}
        {color.water_ratio > 0 && (
          <div className="text-[10px] text-purple-mist font-sans">
            + {color.water_ratio}% water
          </div>
        )}

        {/* Note */}
        {color.note && (
          <div className="text-[10px] text-text-muted font-sans italic truncate" title={color.note}>
            {color.note}
          </div>
        )}

        {/* Actions — visible on hover */}
        <div className="flex gap-2 pt-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => { setEditing(true); setEditName(color.name); }}
            className="text-[10px] text-purple hover:text-purple-deep font-sans cursor-pointer"
          >
            Rename
          </button>
          <button
            onClick={handleDelete}
            className={`text-[10px] font-sans cursor-pointer ${confirmDelete ? 'text-red-600 font-medium' : 'text-text-muted hover:text-red-500'}`}
          >
            {confirmDelete ? 'Confirm?' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
