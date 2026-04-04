import { useState } from 'react';
import { useWatercolorStore } from '@/hooks/usePaintStore';
import { mixColors, getMixKey } from '@/lib/colorMath';

export function MixingMatrix() {
  const [collapsed, setCollapsed] = useState(false);
  const paintState = useWatercolorStore((s) => s.paintState);
  const mixData = useWatercolorStore((s) => s.mixData);
  const validatedSet = useWatercolorStore((s) => s.validatedSet);
  const selection = useWatercolorStore((s) => s.selection);
  const selectCell = useWatercolorStore((s) => s.selectCell);
  const getEnabledIndices = useWatercolorStore((s) => s.getEnabledIndices);

  const enabled = getEnabledIndices();
  const selSet = new Set(selection);

  return (
    <div>
      <div
        className="flex items-center gap-1.5 cursor-pointer text-sm font-semibold text-purple select-none mb-1.5"
        onClick={() => setCollapsed((c) => !c)}
      >
        <span
          className={`inline-block text-[10px] transition-transform duration-200 ${collapsed ? '' : 'rotate-90'}`}
        >
          &#9654;
        </span>
        Mixing Matrix
      </div>

      {!collapsed && (
        <div className="overflow-auto">
          {enabled.length < 2 ? (
            <div className="p-5 text-[#aaa] italic text-sm">Enable at least 2 paints</div>
          ) : (
            <table className="border-collapse">
              <thead>
                <tr>
                  <th />
                  {enabled.map((ci) => (
                    <th
                      key={ci}
                      className="text-[9px] font-normal text-text-muted px-0.5 [writing-mode:vertical-rl] [text-orientation:mixed] rotate-180 h-20 align-bottom pb-1 whitespace-nowrap"
                    >
                      <span
                        className="inline-block w-[7px] h-[7px] rounded-full mr-0.5 align-middle border border-black/10"
                        style={{ backgroundColor: paintState[ci].hex }}
                      />
                      {paintState[ci].name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {enabled.map((ri) => (
                  <tr key={ri}>
                    <th className="text-[9px] font-normal text-text-muted text-right pr-1.5 whitespace-nowrap">
                      <span
                        className="inline-block w-[7px] h-[7px] rounded-full mr-0.5 align-middle border border-black/10"
                        style={{ backgroundColor: paintState[ri].hex }}
                      />
                      {paintState[ri].name}
                    </th>
                    {enabled.map((ci) => {
                      if (ri === ci) {
                        return (
                          <td
                            key={ci}
                            className="w-8 h-8 border border-border cursor-default"
                            style={{ backgroundColor: paintState[ri].hex }}
                          />
                        );
                      }
                      const key = getMixKey(ri, ci);
                      const data = mixData[key] ?? {};
                      const ratio = data.ratio ?? 50;
                      const hex = mixColors(paintState[ri].hex, paintState[ci].hex, ratio / 100);
                      const isSelected = selSet.has(ri) && selSet.has(ci) && selection.length === 2;
                      const isValidated = validatedSet.has(`${ri}-${ci}`) || !!data.validated;

                      return (
                        <td
                          key={ci}
                          className={`w-8 h-8 border border-border cursor-pointer relative transition-transform duration-100 hover:scale-125 hover:shadow-[0_2px_10px_rgba(0,0,0,0.2)] hover:z-10 ${
                            isSelected ? 'outline-2 outline-purple outline-offset-[-1px] z-[11]' : ''
                          }`}
                          style={{ backgroundColor: hex }}
                          onClick={() => selectCell(ri, ci)}
                        >
                          {isValidated && (
                            <span className="absolute top-px right-0.5 text-[8px] text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] pointer-events-none">
                              &#10003;
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
