import { useState, type FormEvent } from 'react';
import { useColorLibrary } from '@/hooks/useColorLibrary';
import { useWatercolorStore } from '@/hooks/usePaintStore';
import { useAuth } from '@/hooks/useAuth';
import { mixColors, mixColorsWeighted, diluteWithWater, getMixKey } from '@/lib/colorMath';

export function SaveColorModal() {
  const { showSaveModal, closeSaveModal, saveColor } = useColorLibrary();
  const { user } = useAuth();
  const selection = useWatercolorStore((s) => s.selection);
  const blendWeights = useWatercolorStore((s) => s.blendWeights);
  const paintState = useWatercolorStore((s) => s.paintState);
  const mixData = useWatercolorStore((s) => s.mixData);

  const waterRatio = useWatercolorStore((s) => s.waterRatio);

  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!showSaveModal || !user || selection.length < 2) return null;

  // Compute the mixed color
  let hex: string;
  let ratios: number[];
  const paintIndices = [...selection];
  const paints = selection.map((i) => paintState[i]);

  if (selection.length === 2) {
    const key = getMixKey(selection[0], selection[1]);
    const ratio = (mixData[key]?.ratio ?? 50) / 100;
    hex = mixColors(paints[0].hex, paints[1].hex, ratio);
    ratios = [Math.round((1 - ratio) * 100), Math.round(ratio * 100)];
  } else {
    const hexes = paints.map((p) => p.hex);
    const weights = blendWeights.length === selection.length ? blendWeights : selection.map(() => 1);
    hex = mixColorsWeighted(hexes, weights);
    const total = weights.reduce((a, b) => a + b, 0) || 1;
    ratios = weights.map((w) => Math.round((w / total) * 100));
  }

  // Apply water dilution to the saved hex
  const dilutedHex = diluteWithWater(hex, waterRatio / 100);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a name');
      return;
    }
    setSaving(true);
    setError('');
    const result = await saveColor({
      user_id: user.id,
      name: name.trim(),
      hex: dilutedHex,
      paint_indices: paintIndices,
      ratios,
      water_ratio: waterRatio,
      note: note.trim() || undefined,
    });
    setSaving(false);
    if (result) {
      setName('');
      setNote('');
      closeSaveModal();
    } else {
      setError('Failed to save. Please try again.');
    }
  };

  const handleClose = () => {
    setName('');
    setNote('');
    setError('');
    closeSaveModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative bg-warm-white rounded-2xl shadow-[0_8px_40px_rgba(61,34,88,0.25)] w-full max-w-md mx-4 overflow-hidden">
        {/* Purple header */}
        <div className="relative bg-gradient-to-r from-purple-dark via-purple-deep to-purple-dark px-8 py-5">
          <div className="absolute bottom-0 left-0 right-0 h-[2px]"
            style={{ background: 'linear-gradient(90deg, transparent 5%, rgba(201,152,46,0.6) 30%, rgba(240,217,122,0.8) 50%, rgba(201,152,46,0.6) 70%, transparent 95%)' }}
          />
          <h2 className="text-lg font-display font-medium text-white/95 tracking-wide">
            Save to My Colors
          </h2>
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-white/40 hover:text-white/80 hover:bg-white/10 transition-all cursor-pointer"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-8 py-6 space-y-4">
          {/* Color swatch preview */}
          <div className="flex items-center gap-4">
            <div
              className="w-20 h-20 rounded-xl border-2 border-white shadow-[0_2px_12px_rgba(0,0,0,0.1)] shrink-0"
              style={{ backgroundColor: dilutedHex }}
            />
            <div className="flex-1 min-w-0">
              <div className="text-[11px] text-text-muted font-sans uppercase tracking-wider mb-1">
                {dilutedHex.toUpperCase()}
                {waterRatio > 0 && (
                  <span className="ml-2 text-purple-mist">+ {waterRatio}% water</span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {paints.map((p, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <span
                      className="w-3 h-3 rounded-full border border-black/10 shrink-0"
                      style={{ backgroundColor: p.hex }}
                    />
                    <span className="text-[10px] text-text-light font-sans">
                      {p.name.split(' ').slice(0, 2).join(' ')} ({ratios[i]}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Name input */}
          <div>
            <label className="block text-[11px] text-text-muted font-sans uppercase tracking-wider mb-1.5">
              Color Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-cream text-sm font-sans text-text-light focus:outline-2 focus:outline-purple focus:border-purple transition-colors"
              placeholder="e.g. Stormy Twilight"
            />
          </div>

          {/* Optional note */}
          <div>
            <label className="block text-[11px] text-text-muted font-sans uppercase tracking-wider mb-1.5">
              Note <span className="normal-case">(optional)</span>
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-cream text-sm font-sans text-text-light focus:outline-2 focus:outline-purple focus:border-purple transition-colors resize-none"
              placeholder="What's this color good for?"
            />
          </div>

          {error && (
            <div className="text-sm text-red-600 font-sans bg-red-50 px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2.5 rounded-xl font-sans text-sm text-text-muted border border-border hover:bg-cream transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-3 rounded-xl font-sans text-sm font-medium cursor-pointer transition-all duration-200 bg-gradient-to-r from-purple to-purple-deep text-white shadow-[0_2px_12px_rgba(124,77,171,0.3)] hover:shadow-[0_4px_20px_rgba(124,77,171,0.4)] hover:translate-y-[-1px] active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : 'Save Color'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
