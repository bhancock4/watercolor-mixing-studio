import { useWatercolorStore } from '@/hooks/usePaintStore';

export function PaletteActions() {
  const setOwnedOnly = useWatercolorStore((s) => s.setOwnedOnly);
  const setAllEnabled = useWatercolorStore((s) => s.setAllEnabled);

  const btn =
    'px-2.5 py-1 border border-border rounded-lg bg-warm-white font-sans text-[11px] text-text-muted cursor-pointer transition-all duration-150 hover:border-purple-mist hover:text-purple hover:bg-purple-wash';

  return (
    <div className="flex gap-1.5 mt-1">
      <button className={btn} onClick={setOwnedOnly}>Owned Only</button>
      <button className={btn} onClick={() => setAllEnabled(true)}>All On</button>
      <button className={btn} onClick={() => setAllEnabled(false)}>All Off</button>
    </div>
  );
}
