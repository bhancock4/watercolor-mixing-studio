import { useWatercolorStore } from '@/hooks/usePaintStore';
import { getMixKey } from '@/lib/colorMath';

export function MixActions() {
  const selection = useWatercolorStore((s) => s.selection);
  const paintState = useWatercolorStore((s) => s.paintState);
  const mixData = useWatercolorStore((s) => s.mixData);
  const validatedSet = useWatercolorStore((s) => s.validatedSet);
  const toggleValidated = useWatercolorStore((s) => s.toggleValidated);
  const setNote = useWatercolorStore((s) => s.setNote);

  if (selection.length !== 2) return null;

  const [idxA, idxB] = selection;
  const paintA = paintState[idxA];
  const paintB = paintState[idxB];
  if (!paintA?.enabled || !paintB?.enabled) return null;

  const key = getMixKey(idxA, idxB);
  const data = mixData[key] ?? {};
  const isValidated =
    validatedSet.has(`${idxA}-${idxB}`) || !!data.validated;

  const handleNote = () => {
    const existing = data.note ?? '';
    const note = prompt(
      `Name this mix (${paintA.name} + ${paintB.name}):`,
      existing,
    );
    if (note !== null) {
      setNote(key, note);
    }
  };

  return (
    <div className="flex gap-2">
      <button
        className={`flex-1 px-3 py-2.5 border rounded-xl font-sans text-[13px] cursor-pointer transition-all duration-150 ${
          isValidated
            ? 'bg-purple text-white border-purple shadow-sm'
            : 'bg-warm-white text-text-light border-border hover:border-purple-mist hover:text-purple hover:bg-purple-wash'
        }`}
        onClick={() => toggleValidated(key)}
      >
        {isValidated ? 'Tested \u2713' : 'Mark as Tested'}
      </button>
      <button
        className="flex-1 px-3 py-2.5 border border-border rounded-xl bg-warm-white font-sans text-[13px] cursor-pointer text-text-light transition-all duration-150 hover:border-gold-light hover:text-gold-dark hover:bg-gold-wash"
        onClick={handleNote}
      >
        Add Note
      </button>
    </div>
  );
}
