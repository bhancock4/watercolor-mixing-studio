import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useColorLibrary } from '@/hooks/useColorLibrary';
import { PaletteCard } from '@/components/library/PaletteCard';
import { PaletteDetail } from '@/components/library/PaletteDetail';
import { PaintingCard } from '@/components/library/PaintingCard';

export function Palettes() {
  const { user } = useAuth();
  const { palettes, paintings, loading, createPalette, openUploadModal } = useColorLibrary();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');

  if (!user) {
    return (
      <div className="flex-1 flex items-center justify-center p-12">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4 opacity-30">▦</div>
          <h2 className="text-xl font-display font-semibold text-purple mb-2">Palettes</h2>
          <p className="text-sm text-text-muted font-sans">
            Sign in to create and manage your color palettes.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-12">
        <div className="text-sm text-text-muted font-sans">Loading your palettes...</div>
      </div>
    );
  }

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const palette = await createPalette({ user_id: user.id, name: newName.trim() });
    if (palette) {
      setExpandedId(palette.id);
      setNewName('');
      setCreating(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-3xl mx-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-display font-semibold text-purple">Palettes</h2>
            {palettes.length > 0 && (
              <span className="text-[11px] font-sans text-text-muted bg-purple-wash px-2 py-0.5 rounded-full">
                {palettes.length}
              </span>
            )}
          </div>
          {!creating && (
            <button
              onClick={() => setCreating(true)}
              className="px-3.5 py-1.5 rounded-lg text-[12px] font-sans font-medium cursor-pointer transition-all duration-200 border border-gold/50 text-gold-dark bg-gold-wash hover:bg-gold-light/30 hover:border-gold"
            >
              + New Palette
            </button>
          )}
        </div>

        {/* Create palette inline form */}
        {creating && (
          <div className="card card-accent p-4 mb-4">
            <h3 className="text-[14px] font-display font-semibold text-purple mb-3">New Palette</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                autoFocus
                placeholder="Palette name"
                className="flex-1 px-3 py-2 rounded-lg border border-border bg-cream text-sm font-sans text-text-light focus:outline-2 focus:outline-purple focus:border-purple transition-colors"
              />
              <button
                onClick={handleCreate}
                disabled={!newName.trim()}
                className="px-4 py-2 rounded-lg font-sans text-sm font-medium cursor-pointer transition-all bg-gradient-to-r from-purple to-purple-deep text-white hover:shadow-[0_2px_12px_rgba(124,77,171,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create
              </button>
              <button
                onClick={() => { setCreating(false); setNewName(''); }}
                className="px-3 py-2 rounded-lg font-sans text-sm text-text-muted border border-border hover:bg-cream cursor-pointer transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Palette list */}
        {palettes.length === 0 && !creating ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4 opacity-30">▦</div>
            <h3 className="text-lg font-display font-semibold text-purple mb-2">No Palettes Yet</h3>
            <div className="gold-accent my-3 mx-auto w-16" />
            <p className="text-sm text-text-muted font-sans leading-relaxed max-w-sm mx-auto">
              Create curated palettes from your saved colors and tube paints.
              Associate them with paintings and reference images.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {palettes.map((palette) =>
              expandedId === palette.id ? (
                <PaletteDetail
                  key={palette.id}
                  palette={palette}
                  onCollapse={() => setExpandedId(null)}
                />
              ) : (
                <PaletteCard
                  key={palette.id}
                  palette={palette}
                  expanded={false}
                  onToggle={() => setExpandedId(palette.id)}
                />
              ),
            )}
          </div>
        )}

        {/* Reference Images section */}
        {paintings.length > 0 && (
          <div className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-display font-semibold text-purple">Reference Images</h2>
                <span className="text-[11px] font-sans text-text-muted bg-purple-wash px-2 py-0.5 rounded-full">
                  {paintings.length}
                </span>
              </div>
              <button
                onClick={() => openUploadModal()}
                className="px-3.5 py-1.5 rounded-lg text-[12px] font-sans font-medium cursor-pointer transition-all duration-200 border border-gold/50 text-gold-dark bg-gold-wash hover:bg-gold-light/30 hover:border-gold"
              >
                + Upload Image
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {paintings.map((painting) => (
                <PaintingCard key={painting.id} painting={painting} showPaletteLink />
              ))}
            </div>
          </div>
        )}

        {/* Upload button when no paintings yet but palettes exist */}
        {paintings.length === 0 && palettes.length > 0 && (
          <div className="mt-10 text-center">
            <div className="gold-accent my-3 mx-auto w-16" />
            <p className="text-[12px] text-text-muted font-sans mb-3">
              Upload reference images and link them to your palettes.
            </p>
            <button
              onClick={() => openUploadModal()}
              className="px-4 py-2 rounded-lg text-[12px] font-sans font-medium cursor-pointer transition-all duration-200 border border-gold/50 text-gold-dark bg-gold-wash hover:bg-gold-light/30 hover:border-gold"
            >
              + Upload First Image
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
