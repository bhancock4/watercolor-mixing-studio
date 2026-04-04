import { useState } from 'react';
import { useColorLibrary } from '@/hooks/useColorLibrary';
import { AddItemPicker } from './AddItemPicker';
import { PaintingCard } from './PaintingCard';
import type { PaletteWithItems } from '@/types/library';

interface Props {
  palette: PaletteWithItems;
  onCollapse: () => void;
}

export function PaletteDetail({ palette, onCollapse }: Props) {
  const { updatePalette, deletePalette, removePaletteItem, movePaletteItem, paintings, openUploadModal } = useColorLibrary();
  const linkedPaintings = paintings.filter((p) => p.palette_id === palette.id);
  const [editingName, setEditingName] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);
  const [name, setName] = useState(palette.name);
  const [description, setDescription] = useState(palette.description ?? '');
  const [showPicker, setShowPicker] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSaveName = () => {
    if (name.trim() && name.trim() !== palette.name) {
      updatePalette(palette.id, { name: name.trim() });
    }
    setEditingName(false);
  };

  const handleSaveDesc = () => {
    const val = description.trim() || null;
    if (val !== palette.description) {
      updatePalette(palette.id, { description: val });
    }
    setEditingDesc(false);
  };

  const handleDelete = () => {
    if (confirmDelete) {
      deletePalette(palette.id);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  return (
    <div className="card ring-2 ring-purple/30 overflow-hidden">
      <div className="p-4 space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            {editingName ? (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={handleSaveName}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                autoFocus
                className="text-[15px] font-display font-semibold text-purple border border-border rounded px-2 py-0.5 bg-cream focus:outline-2 focus:outline-purple w-full"
              />
            ) : (
              <h3
                className="text-[15px] font-display font-semibold text-purple cursor-pointer hover:text-purple-deep"
                onClick={() => { setEditingName(true); setName(palette.name); }}
                title="Click to rename"
              >
                {palette.name}
              </h3>
            )}

            {editingDesc ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={handleSaveDesc}
                rows={2}
                autoFocus
                className="mt-1 w-full text-[12px] font-sans text-text-light border border-border rounded px-2 py-1 bg-cream focus:outline-2 focus:outline-purple resize-none"
                placeholder="Add a description..."
              />
            ) : (
              <p
                className="text-[12px] text-text-muted font-sans mt-0.5 cursor-pointer hover:text-text-light"
                onClick={() => { setEditingDesc(true); setDescription(palette.description ?? ''); }}
              >
                {palette.description || 'Click to add description...'}
              </p>
            )}
          </div>
          <button
            onClick={onCollapse}
            className="text-[11px] text-text-muted hover:text-purple font-sans cursor-pointer ml-3 shrink-0"
            title="Close editor"
          >
            ✕
          </button>
        </div>

        <div className="gold-accent" />

        {/* Items list */}
        {palette.items.length === 0 ? (
          <div className="text-[12px] text-text-muted font-sans text-center py-4">
            No colors yet. Click <strong>Add Color</strong> below to get started.
          </div>
        ) : (
          <div className="space-y-1">
            {palette.items.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-cream/50 hover:bg-purple-wash/20 group transition-colors"
              >
                {/* Reorder buttons */}
                <div className="flex flex-col gap-0.5 shrink-0">
                  <button
                    onClick={() => idx > 0 && movePaletteItem(palette.id, idx, idx - 1)}
                    disabled={idx === 0}
                    className="text-[8px] text-text-muted hover:text-purple cursor-pointer disabled:opacity-20 disabled:cursor-default leading-none"
                  >
                    ▲
                  </button>
                  <button
                    onClick={() => idx < palette.items.length - 1 && movePaletteItem(palette.id, idx, idx + 1)}
                    disabled={idx === palette.items.length - 1}
                    className="text-[8px] text-text-muted hover:text-purple cursor-pointer disabled:opacity-20 disabled:cursor-default leading-none"
                  >
                    ▼
                  </button>
                </div>

                <span
                  className="w-6 h-6 rounded-full border border-black/10 shrink-0 shadow-sm"
                  style={{ backgroundColor: item.hex }}
                />
                <span className="text-[12px] font-sans text-text-light truncate flex-1">
                  {item.name}
                </span>
                <span className="text-[10px] text-text-muted font-sans shrink-0">
                  {item.custom_color_id ? 'Custom' : 'Tube'}
                </span>
                <button
                  onClick={() => removePaletteItem(palette.id, item.id)}
                  className="text-[10px] text-text-muted hover:text-red-500 font-sans cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add item picker */}
        {showPicker ? (
          <AddItemPicker palette={palette} onClose={() => setShowPicker(false)} />
        ) : (
          <button
            onClick={() => setShowPicker(true)}
            className="w-full px-3 py-2 rounded-lg border border-dashed border-purple-mist text-[12px] font-sans text-purple hover:bg-purple-wash/30 hover:border-purple cursor-pointer transition-colors"
          >
            + Add Color
          </button>
        )}

        {/* Reference images */}
        <div className="gold-accent" />
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-[13px] font-display font-semibold text-purple">
              Reference Images
            </h4>
            <button
              onClick={() => openUploadModal(palette.id)}
              className="text-[11px] font-sans text-purple hover:text-purple-deep cursor-pointer"
            >
              + Upload
            </button>
          </div>
          {linkedPaintings.length === 0 ? (
            <div className="text-[11px] text-text-muted font-sans text-center py-3">
              No images linked to this palette yet.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {linkedPaintings.map((painting) => (
                <PaintingCard key={painting.id} painting={painting} />
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-1">
          <button
            onClick={handleDelete}
            className={`text-[10px] font-sans cursor-pointer ${confirmDelete ? 'text-red-600 font-medium' : 'text-text-muted hover:text-red-500'}`}
          >
            {confirmDelete ? 'Confirm delete palette?' : 'Delete Palette'}
          </button>
          <button
            onClick={onCollapse}
            className="px-5 py-2 rounded-lg font-sans text-sm font-medium cursor-pointer transition-all bg-gradient-to-r from-purple to-purple-deep text-white hover:shadow-[0_2px_12px_rgba(124,77,171,0.3)]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
