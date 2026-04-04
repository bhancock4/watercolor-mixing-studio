import { useState } from 'react';
import { ALL_PAINTS } from '@/data/paints';
import type { CustomColor } from '@/types/library';
import { useColorLibrary } from '@/hooks/useColorLibrary';

interface Props {
  color: CustomColor;
}

export function ColorRow({ color }: Props) {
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
    <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-purple-wash/30 group transition-colors">
      {/* Swatch */}
      <div
        className="w-8 h-8 rounded-full border-2 border-white shadow-[0_1px_4px_rgba(0,0,0,0.1)] shrink-0"
        style={{ backgroundColor: color.hex }}
      />

      {/* Name */}
      <div className="flex-1 min-w-0">
        {editing ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => e.key === 'Enter' && handleRename()}
            autoFocus
            className="text-[13px] font-display font-semibold text-purple border border-border rounded px-1.5 py-0.5 bg-cream focus:outline-2 focus:outline-purple w-full"
          />
        ) : (
          <span
            className="text-[13px] font-display font-semibold text-purple truncate block cursor-pointer hover:text-purple-deep"
            onClick={() => { setEditing(true); setEditName(color.name); }}
          >
            {color.name}
          </span>
        )}
        <span className="text-[10px] text-text-muted font-sans">
          {color.hex.toUpperCase()}
        </span>
      </div>

      {/* Component paints */}
      <div className="flex items-center gap-1 shrink-0">
        {paints.map((paint, i) => (
          <div key={i} className="flex items-center gap-0.5" title={`${paint.name} (${Math.round((color.ratios[i] / totalRatio) * 100)}%)`}>
            <span
              className="w-3 h-3 rounded-full border border-black/10"
              style={{ backgroundColor: paint.hex }}
            />
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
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
  );
}
