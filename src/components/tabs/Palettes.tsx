export function Palettes() {
  return (
    <div className="flex items-center justify-center h-full watercolor-bg">
      <div className="text-center p-16">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-gold-wash to-purple-light flex items-center justify-center">
          <span className="text-3xl opacity-40">▦</span>
        </div>
        <h2 className="text-2xl font-display font-light text-purple-deep mb-3">Palettes</h2>
        <p className="text-sm text-text-muted max-w-sm font-sans leading-relaxed">
          Create curated palettes from your saved colors and tube paints.
          Associate them with paintings and reference images.
        </p>
        <div className="gold-accent mt-8 max-w-[200px] mx-auto" />
      </div>
    </div>
  );
}
