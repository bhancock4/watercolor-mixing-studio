import { GamutCanvas } from '@/components/gamut/GamutCanvas';
import { GamutControls } from '@/components/gamut/GamutControls';
import { MixPreview } from '@/components/mix/MixPreview';
import { RatioControl } from '@/components/mix/RatioControl';
import { MixActions } from '@/components/mix/MixActions';
import { WeightSliders } from '@/components/mix/WeightSliders';
import { PaintList } from '@/components/sidebar/PaintList';
import { PaletteActions } from '@/components/sidebar/PaletteActions';
import { StatsBar } from '@/components/sidebar/StatsBar';
import { useWatercolorStore } from '@/hooks/usePaintStore';
import { useAuth } from '@/hooks/useAuth';
import { useColorLibrary } from '@/hooks/useColorLibrary';

export function MixingLab() {
  const selection = useWatercolorStore((s) => s.selection);
  const { user } = useAuth();
  const { openSaveModal } = useColorLibrary();
  const { openAuthModal } = useAuth();

  return (
    <div className="grid grid-cols-[1fr_300px] gap-x-10 h-full overflow-hidden max-[1100px]:grid-cols-1 max-[1100px]:gap-x-0">
      {/* Main area */}
      <div className="flex flex-col overflow-y-auto">
        <div className="flex gap-5 px-5 pt-0 pb-5 items-start max-[1100px]:flex-col max-[1100px]:items-center">
          {/* Gamut wheel + controls */}
          <div className="flex-[5] min-w-0 relative">
            <div className="absolute left-0 top-2 z-10">
              <GamutControls />
            </div>
            <div className="max-w-[min(80vh,770px)] aspect-square relative mx-auto">
              <GamutCanvas />
            </div>
          </div>

          {/* Mix detail — top-aligned with where the wheel circle visually starts */}
          <div className="flex-[3] min-w-[380px] max-w-[600px] flex flex-col gap-3 overflow-y-auto pt-[4%] max-[1100px]:w-full max-[1100px]:max-w-[600px] max-[1100px]:pt-0">
            <MixPreview />
            {selection.length === 2 && (
              <>
                <RatioControl />
                <MixActions />
              </>
            )}
            {selection.length >= 3 && <WeightSliders />}
            {selection.length >= 2 && (
              <button
                className="w-full px-4 py-3 rounded-xl font-sans text-sm font-medium cursor-pointer transition-all duration-200 bg-gradient-to-r from-purple to-purple-deep text-white shadow-[0_2px_12px_rgba(124,77,171,0.3)] hover:shadow-[0_4px_20px_rgba(124,77,171,0.4)] hover:translate-y-[-1px] active:translate-y-0"
                onClick={() => user ? openSaveModal() : openAuthModal()}
              >
                Save to My Colors
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="relative bg-warm-white p-4 flex flex-col gap-3 overflow-hidden max-[1100px]:border-t max-[1100px]:border-border">
        {/* Purple/gold gradient border left */}
        <div className="absolute left-0 top-0 bottom-0 w-[2px] max-[1100px]:hidden" style={{ background: 'linear-gradient(180deg, #c9982e 0%, #7c4dab 30%, #5a3580 70%, #c9982e 100%)' }} />
        <div className="text-[11px] text-text-muted font-sans">
          Click paints to select · right-click to add them to the color wheel
        </div>
        <PaintList />
        <PaletteActions />
        <StatsBar />
      </div>
    </div>
  );
}
