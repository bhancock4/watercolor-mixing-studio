import { useWatercolorStore } from '@/hooks/usePaintStore';
import { getMixKey } from '@/lib/colorMath';
import { UserMenu } from '@/components/auth/UserMenu';

export function Header() {
  const paintState = useWatercolorStore((s) => s.paintState);
  const mixData = useWatercolorStore((s) => s.mixData);
  const validatedSet = useWatercolorStore((s) => s.validatedSet);
  const getEnabledIndices = useWatercolorStore((s) => s.getEnabledIndices);

  const enabled = getEnabledIndices();
  const total = (enabled.length * (enabled.length - 1)) / 2;
  let validated = 0;
  for (let ii = 0; ii < enabled.length; ii++) {
    for (let jj = ii + 1; jj < enabled.length; jj++) {
      const key = getMixKey(enabled[ii], enabled[jj]);
      if (validatedSet.has(`${enabled[ii]}-${enabled[jj]}`) || mixData[key]?.validated) validated++;
    }
  }
  const pct = total > 0 ? Math.round((validated / total) * 100) : 0;

  return (
    <header className="relative z-20">
      {/* Layered gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-dark via-purple-deep to-purple-dark" />
      {/* Watercolor wash overlays */}
      <div className="absolute inset-0 opacity-30"
        style={{
          background: `
            radial-gradient(ellipse at 20% 50%, rgba(201,152,46,0.4) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 50%, rgba(240,217,122,0.2) 0%, transparent 40%),
            radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.1) 0%, transparent 60%)
          `
        }}
      />
      {/* Gold accent line at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px]"
        style={{
          background: 'linear-gradient(90deg, transparent 5%, rgba(201,152,46,0.6) 30%, rgba(240,217,122,0.8) 50%, rgba(201,152,46,0.6) 70%, transparent 95%)'
        }}
      />

      <div className="relative px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Logo mark */}
          <div className="relative w-10 h-10">
            <svg viewBox="0 0 40 40" className="w-full h-full">
              {/* Watercolor paint drops */}
              <circle cx="14" cy="14" r="10" fill="rgba(201,152,46,0.6)" />
              <circle cx="26" cy="14" r="10" fill="rgba(124,77,171,0.7)" />
              <circle cx="20" cy="24" r="10" fill="rgba(90,53,128,0.5)" />
              {/* Overlap glow */}
              <circle cx="20" cy="16" r="6" fill="rgba(255,255,255,0.15)" />
              {/* SLH */}
              <text x="20" y="20" textAnchor="middle" dominantBaseline="central"
                fontFamily="Cormorant Garamond, Georgia, serif" fontSize="9" fontWeight="600"
                fill="rgba(255,255,255,0.9)" letterSpacing="1">SLH</text>
            </svg>
          </div>

          <div>
            <h1 className="text-[22px] font-display font-light tracking-wide text-white/95 leading-tight">
              <span className="font-medium">SLH</span>{' '}
              <span className="text-gold-light/80">Watercolor</span>{' '}
              Mixing Studio
            </h1>
            <div className="text-[11px] text-white/40 tracking-[0.15em] uppercase mt-0.5 font-sans font-light">
              Daniel Smith Palette Explorer
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-[11px] text-white/50 font-sans">
          <span>
            <span className="text-gold-light/70 font-medium">{paintState.filter((p) => p.enabled).length}</span> paints
          </span>
          <span className="text-white/20">|</span>
          <span>
            <span className="text-gold-light/70 font-medium">{pct}%</span> explored
          </span>
          <span className="text-white/20">|</span>
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
