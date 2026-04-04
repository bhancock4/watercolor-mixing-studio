import { GAPS } from '@/data/gaps';
import { GapCard } from './GapCard';
import { useWatercolorStore } from '@/hooks/usePaintStore';

export function GapAnalysis() {
  const paintState = useWatercolorStore((s) => s.paintState);
  const enabledNames = new Set(paintState.filter((p) => p.enabled).map((p) => p.name));
  const activeGaps = GAPS.filter((gap) => !enabledNames.has(gap.dsName));

  if (activeGaps.length === 0) {
    return (
      <div className="card px-6 py-5">
        <h2 className="text-lg font-display font-light text-purple-deep mb-4">
          Palette Gap Analysis
        </h2>
        <p className="text-sm text-text-muted font-sans">
          No gaps detected — your collection covers all recommended color zones.
        </p>
      </div>
    );
  }

  return (
    <div className="card px-6 py-5">
      <h2 className="text-lg font-display font-light text-purple-deep mb-4">
        Palette Gap Analysis <span className="text-purple-mist">&mdash;</span> <span className="text-gold-dark">What You&rsquo;re Missing</span>
      </h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3">
        {activeGaps.map((gap) => (
          <GapCard key={gap.slug} gap={gap} />
        ))}
      </div>
    </div>
  );
}
