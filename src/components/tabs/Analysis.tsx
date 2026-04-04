import { MixingMatrix } from '@/components/sidebar/MixingMatrix';
import { GapAnalysis } from '@/components/gap/GapAnalysis';
import { StatsBar } from '@/components/sidebar/StatsBar';

export function Analysis() {
  return (
    <div className="overflow-y-auto h-full watercolor-bg">
      <div className="max-w-5xl mx-auto p-6 flex flex-col gap-6">
        <div>
          <h2 className="text-lg font-display text-purple-deep mb-3">Mixing Matrix</h2>
          <div className="card p-5 overflow-auto">
            <MixingMatrix />
          </div>
        </div>
        <GapAnalysis />
        <StatsBar />
      </div>
    </div>
  );
}
