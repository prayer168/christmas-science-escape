import { useState } from 'react';
import { Gift, Sparkles } from 'lucide-react';
import { SnowGlobeScene } from './SnowGlobeScene';
import { soundEngine } from '../audio/soundEngine';
import { useGameStore } from '../store/gameStore';

export default function GiftBoxFinale() {
  const { audioMode } = useGameStore();
  const [opened, setOpened] = useState(false);

  if (opened) {
    return <SnowGlobeScene />;
  }

  return (
    <div className="fixed inset-0 z-20 flex flex-col items-center justify-center bg-radial from-[#162447]/92 via-[#091021]/96 to-[#050914] p-6 text-center">
      <div className="space-y-6 max-w-md">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#72EFDD]/15 border border-[#72EFDD]/45 text-[#72EFDD] text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          12 道星光能量環已全數匯聚
        </div>

        <div className="flex justify-center py-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playSparkle(audioMode);
              setOpened(true);
            }}
            className="group relative w-52 h-52 rounded-3xl bg-gradient-to-br from-[#9B2226] via-[#B91C1C] to-[#7F1D1D] border-4 border-[#F4A261] shadow-[0_0_70px_rgba(114,239,221,0.45)] flex flex-col items-center justify-center gap-3 cursor-pointer hover:scale-105 transition-all animate-float-gentle"
          >
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-6 bg-[#F4A261]/90" />
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-6 bg-[#F4A261]/90" />
            <div className="relative z-10 w-16 h-16 rounded-2xl bg-[#0B1224]/90 border-2 border-[#72EFDD] flex items-center justify-center shadow-lg">
              <Gift className="w-9 h-9 text-[#72EFDD] group-hover:rotate-12 transition-transform" />
            </div>
            <span className="relative z-10 px-3.5 py-1 rounded-full bg-[#0B1224]/90 text-[#FDF6E3] text-xs font-black tracking-wide">
              點擊拆開聖誕禮盒
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
