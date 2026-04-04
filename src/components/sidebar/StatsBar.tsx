import { useWatercolorStore } from '@/hooks/usePaintStore';
import { getMixKey } from '@/lib/colorMath';

export function StatsBar() {
  const mixData = useWatercolorStore((s) => s.mixData);
  const validatedSet = useWatercolorStore((s) => s.validatedSet);
  const getEnabledIndices = useWatercolorStore((s) => s.getEnabledIndices);

  const enabled = getEnabledIndices();
  const total = (enabled.length * (enabled.length - 1)) / 2;

  let validated = 0;
  for (let i = 0; i < enabled.length; i++) {
    for (let j = i + 1; j < enabled.length; j++) {
      const key = getMixKey(enabled[i], enabled[j]);
      if (validatedSet.has(`${enabled[i]}-${enabled[j]}`) || mixData[key]?.validated) validated++;
    }
  }

  const pct = total > 0 ? Math.round((validated / total) * 100) : 0;

  return (
    <div className="text-[10px] text-purple-mist text-center py-2 border-t border-border mt-auto font-sans tracking-wide">
      {validated} of {total} tested · {pct}%
    </div>
  );
}
