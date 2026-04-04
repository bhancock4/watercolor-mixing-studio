import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useColorLibrary } from '@/hooks/useColorLibrary';
import { ColorCard } from '@/components/library/ColorCard';
import { ColorRow } from '@/components/library/ColorRow';

export function MyColors() {
  const { user } = useAuth();
  const { colors, loading } = useColorLibrary();
  const [view, setView] = useState<'grid' | 'list'>('grid');

  if (!user) {
    return (
      <div className="flex-1 flex items-center justify-center p-12">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4 opacity-30">◇</div>
          <h2 className="text-xl font-display font-semibold text-purple mb-2">My Colors</h2>
          <p className="text-sm text-text-muted font-sans">
            Sign in to save and manage your custom color library.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-12">
        <div className="text-sm text-text-muted font-sans">Loading your colors...</div>
      </div>
    );
  }

  if (colors.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-12">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4 opacity-30">◇</div>
          <h2 className="text-xl font-display font-semibold text-purple mb-2">No Colors Yet</h2>
          <div className="gold-accent my-3 mx-auto w-16" />
          <p className="text-sm text-text-muted font-sans leading-relaxed">
            Mix colors in the <strong>Mixing Lab</strong> and click{' '}
            <strong>Save to My Colors</strong> to build your personal color library.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-display font-semibold text-purple">My Colors</h2>
            <span className="text-[11px] font-sans text-text-muted bg-purple-wash px-2 py-0.5 rounded-full">
              {colors.length}
            </span>
          </div>
          <div className="flex items-center gap-1 bg-cream rounded-lg p-0.5 border border-border">
            <button
              onClick={() => setView('grid')}
              className={`px-2.5 py-1 rounded text-[11px] font-sans cursor-pointer transition-colors ${
                view === 'grid' ? 'bg-purple text-white' : 'text-text-muted hover:text-purple'
              }`}
              title="Grid view"
            >
              ▦
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-2.5 py-1 rounded text-[11px] font-sans cursor-pointer transition-colors ${
                view === 'list' ? 'bg-purple text-white' : 'text-text-muted hover:text-purple'
              }`}
              title="List view"
            >
              ☰
            </button>
          </div>
        </div>

        {/* Grid view */}
        {view === 'grid' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {colors.map((color) => (
              <ColorCard key={color.id} color={color} />
            ))}
          </div>
        )}

        {/* List view */}
        {view === 'list' && (
          <div className="card space-y-0.5 p-2">
            {colors.map((color) => (
              <ColorRow key={color.id} color={color} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
