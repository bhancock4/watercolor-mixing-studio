import type { GapInfo } from '@/types/paint';
import { dsSearchUrl } from '@/data/paints';

interface GapCardProps {
  gap: GapInfo;
}

export function GapCard({ gap }: GapCardProps) {
  return (
    <div className="flex gap-3 items-start p-4 rounded-xl border border-border bg-purple-wash/30 hover:bg-purple-wash/60 transition-colors">
      <div className="flex flex-col gap-1 shrink-0 pt-0.5">
        {gap.colors.map((color) => (
          <span
            key={color}
            className="w-7 h-7 rounded-lg border border-black/8 shadow-sm"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
      <div>
        <h4 className="text-[13px] font-display font-semibold text-purple-deep mb-1">
          {gap.title}
        </h4>
        <p className="text-[11px] text-text-muted leading-relaxed font-sans">
          {gap.description}
        </p>
        <div className="text-[11px] mt-2 font-sans">
          Buy:{' '}
          <a
            href={dsSearchUrl(gap.dsName)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-dark font-semibold no-underline border-b border-dashed border-gold hover:text-purple hover:border-purple transition-colors"
          >
            Daniel Smith {gap.dsName}
          </a>
        </div>
      </div>
    </div>
  );
}
