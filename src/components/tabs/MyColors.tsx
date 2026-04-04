export function MyColors() {
  return (
    <div className="flex items-center justify-center h-full watercolor-bg">
      <div className="text-center p-16">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-purple-light to-gold-wash flex items-center justify-center">
          <span className="text-3xl opacity-40">◇</span>
        </div>
        <h2 className="text-2xl font-display font-light text-purple-deep mb-3">My Colors</h2>
        <p className="text-sm text-text-muted max-w-sm font-sans leading-relaxed">
          Your saved custom colors will live here. Mix colors in the Mixing Lab,
          then save them to build your personal color library.
        </p>
        <div className="gold-accent mt-8 max-w-[200px] mx-auto" />
      </div>
    </div>
  );
}
