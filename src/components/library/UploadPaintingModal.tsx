import { useState, useRef, type FormEvent } from 'react';
import { useColorLibrary } from '@/hooks/useColorLibrary';
import { useAuth } from '@/hooks/useAuth';

export function UploadPaintingModal() {
  const { showUploadModal, closeUploadModal, uploadPainting, uploadModalPaletteId, palettes } = useColorLibrary();
  const { user } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [paletteId, setPaletteId] = useState<string | null>(uploadModalPaletteId);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // Sync paletteId when modal opens with a preset palette
  if (showUploadModal && uploadModalPaletteId !== null && paletteId !== uploadModalPaletteId && !file) {
    setPaletteId(uploadModalPaletteId);
  }

  if (!showUploadModal || !user) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    if (!title) {
      // Auto-fill title from filename
      setTitle(f.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) { setError('Please select an image'); return; }
    if (!title.trim()) { setError('Please enter a title'); return; }

    setUploading(true);
    setError('');
    const result = await uploadPainting(user.id, file, title.trim(), paletteId);
    setUploading(false);

    if (result) {
      handleClose();
    } else {
      setError('Upload failed. Make sure the "paintings" storage bucket exists in Supabase.');
    }
  };

  const handleClose = () => {
    setFile(null);
    setPreview(null);
    setTitle('');
    setPaletteId(null);
    setError('');
    closeUploadModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative bg-warm-white rounded-2xl shadow-[0_8px_40px_rgba(61,34,88,0.25)] w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-purple-dark via-purple-deep to-purple-dark px-8 py-5">
          <div className="absolute bottom-0 left-0 right-0 h-[2px]"
            style={{ background: 'linear-gradient(90deg, transparent 5%, rgba(201,152,46,0.6) 30%, rgba(240,217,122,0.8) 50%, rgba(201,152,46,0.6) 70%, transparent 95%)' }}
          />
          <h2 className="text-lg font-display font-medium text-white/95 tracking-wide">
            Upload Reference Image
          </h2>
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-white/40 hover:text-white/80 hover:bg-white/10 transition-all cursor-pointer"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-8 py-6 space-y-4">
          {/* File picker / preview */}
          {preview ? (
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full max-h-48 object-contain rounded-lg border border-border"
              />
              <button
                type="button"
                onClick={() => { setFile(null); setPreview(null); }}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/50 text-white text-xs flex items-center justify-center cursor-pointer hover:bg-black/70"
              >
                &times;
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full py-10 rounded-xl border-2 border-dashed border-purple-mist text-center cursor-pointer hover:bg-purple-wash/20 hover:border-purple transition-colors"
            >
              <div className="text-3xl opacity-30 mb-2">🖼</div>
              <div className="text-[12px] text-text-muted font-sans">
                Click to select an image
              </div>
              <div className="text-[10px] text-text-muted/60 font-sans mt-1">
                JPG, PNG, or WebP · Max 10MB
              </div>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Title */}
          <div>
            <label className="block text-[11px] text-text-muted font-sans uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-cream text-sm font-sans text-text-light focus:outline-2 focus:outline-purple focus:border-purple transition-colors"
              placeholder="e.g. Mountain Sunset Study"
            />
          </div>

          {/* Palette picker */}
          <div>
            <label className="block text-[11px] text-text-muted font-sans uppercase tracking-wider mb-1.5">
              Link to Palette <span className="normal-case">(optional)</span>
            </label>
            <select
              value={paletteId ?? ''}
              onChange={(e) => setPaletteId(e.target.value || null)}
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-cream text-sm font-sans text-text-light focus:outline-2 focus:outline-purple focus:border-purple transition-colors"
            >
              <option value="">No palette</option>
              {palettes.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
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
              disabled={uploading || !file}
              className="flex-1 px-4 py-3 rounded-xl font-sans text-sm font-medium cursor-pointer transition-all duration-200 bg-gradient-to-r from-purple to-purple-deep text-white shadow-[0_2px_12px_rgba(124,77,171,0.3)] hover:shadow-[0_4px_20px_rgba(124,77,171,0.4)] hover:translate-y-[-1px] active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
