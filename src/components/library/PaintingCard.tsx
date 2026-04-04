import { useState } from 'react';
import { useColorLibrary } from '@/hooks/useColorLibrary';
import type { Painting } from '@/types/library';

interface Props {
  painting: Painting;
  showPaletteLink?: boolean;
}

export function PaintingCard({ painting, showPaletteLink = false }: Props) {
  const { updatePaintingInfo, deletePaintingFull, palettes } = useColorLibrary();
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(painting.title);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const linkedPalette = painting.palette_id
    ? palettes.find((p) => p.id === painting.palette_id)
    : null;

  const handleRename = () => {
    if (editTitle.trim() && editTitle.trim() !== painting.title) {
      updatePaintingInfo(painting.id, { title: editTitle.trim() });
    }
    setEditing(false);
  };

  const handleDelete = () => {
    if (confirmDelete) {
      deletePaintingFull(painting.id);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  const handleUnlink = () => {
    updatePaintingInfo(painting.id, { palette_id: null });
  };

  const handleLink = (paletteId: string) => {
    updatePaintingInfo(painting.id, { palette_id: paletteId });
  };

  return (
    <div className="group relative">
      {/* Thumbnail */}
      <div
        className="aspect-[4/3] rounded-lg overflow-hidden border border-border cursor-pointer hover:shadow-[0_2px_12px_rgba(124,77,171,0.15)] transition-shadow"
        onClick={() => setExpanded(!expanded)}
      >
        {painting.image_url ? (
          <img
            src={painting.image_url}
            alt={painting.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-cream flex items-center justify-center text-text-muted text-2xl opacity-30">
            🖼
          </div>
        )}
      </div>

      {/* Title */}
      <div className="mt-1.5 px-0.5">
        {editing ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => e.key === 'Enter' && handleRename()}
            autoFocus
            className="w-full text-[12px] font-sans text-text-light border border-border rounded px-1.5 py-0.5 bg-cream focus:outline-2 focus:outline-purple"
          />
        ) : (
          <h4
            className="text-[12px] font-sans font-medium text-text-light truncate cursor-pointer hover:text-purple"
            onClick={() => { setEditing(true); setEditTitle(painting.title); }}
            title="Click to rename"
          >
            {painting.title}
          </h4>
        )}

        {showPaletteLink && linkedPalette && (
          <div className="text-[10px] text-purple-mist font-sans truncate">
            {linkedPalette.name}
          </div>
        )}
        {showPaletteLink && !linkedPalette && (
          <div className="text-[10px] text-text-muted/50 font-sans italic">
            Unlinked
          </div>
        )}
      </div>

      {/* Expanded actions */}
      {expanded && (
        <div className="mt-2 p-2.5 rounded-lg bg-cream/80 border border-border space-y-2">
          {painting.image_url && (
            <a
              href={painting.image_url}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-[11px] text-purple hover:text-purple-deep font-sans cursor-pointer"
            >
              View full size
            </a>
          )}

          {/* Link/unlink palette */}
          {linkedPalette ? (
            <button
              onClick={handleUnlink}
              className="block text-[11px] text-text-muted hover:text-purple font-sans cursor-pointer"
            >
              Unlink from {linkedPalette.name}
            </button>
          ) : (
            palettes.length > 0 && (
              <div>
                <span className="text-[10px] text-text-muted font-sans">Link to: </span>
                <select
                  onChange={(e) => e.target.value && handleLink(e.target.value)}
                  defaultValue=""
                  className="text-[11px] font-sans text-text-light bg-transparent border-b border-border focus:outline-none cursor-pointer"
                >
                  <option value="">Select palette...</option>
                  {palettes.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            )
          )}

          <div className="flex gap-2 pt-1 border-t border-border/50">
            <button
              onClick={() => { setEditing(true); setEditTitle(painting.title); }}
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
      )}
    </div>
  );
}
