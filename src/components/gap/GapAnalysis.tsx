import { GAPS } from '@/data/gaps';
import { GapCard } from './GapCard';

export function GapAnalysis() {
  return (
    <div className="card px-6 py-5">
      <h2 className="text-lg font-display font-light text-purple-deep mb-4">
        Palette Gap Analysis <span className="text-purple-mist">&mdash;</span> <span className="text-gold-dark">What You&rsquo;re Missing</span>
      </h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3">
        {GAPS.map((gap) => (
          <GapCard key={gap.slug} gap={gap} />
        ))}
      </div>
    </div>
  );
}
