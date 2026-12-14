import { useState } from 'react';
import { Droplets, CheckCircle2, Sparkles } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { useGameStore } from '../../store/gameStore';

interface PuzzleProps {
  onSolved: () => void;
  onAttempt: () => void;
}

export function WaterMovePuzzleG4_1({ onSolved, onAttempt }: PuzzleProps) {
  const { audioMode } = useGameStore();
  const [tubeFilled, setTubeFilled] = useState(false);
  const [outletY, setOutletY] = useState(95); // 來源液面在 Y=115；低於 115（數值 > 130）才會虹吸
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState(
    '先讓虹吸管內充滿糖漿，再將右側出水口降到「低於左側來源液面」，啟動虹吸注滿量杯！'
  );

  const isFlowing = tubeFilled && outletY > 132;

  const handleVerify = () => {
    onAttempt();
    if (!tubeFilled) {
      soundEngine.playError(audioMode);
      setFeedback('✕ 管子裡全是空氣！乾吸管無法自動啟動虹吸，請先點擊「注滿虹吸管」！');
      return;
    }
    if (outletY <= 132) {
      soundEngine.playError(audioMode);
      setFeedback('✕ 出水口高於或等於來源液面（連通管平衡），糖漿流不出去喔！把出水口再拉低！');
      return;
    }
    soundEngine.playSparkle(audioMode);
    setSolved(true);
    setFeedback('✓ 虹吸現象成功啟動！滿水管搭配低出水口讓糖漿順利翻牆，精準注滿解鎖刻度！');
    onSolved();
  };

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl overflow-hidden border border-[#F4A261]/35 bg-[#091326]">
        <svg viewBox="0 0 600 245" className="w-full h-auto block" role="img" aria-label="薑餅屋虹吸糖漿管線">
          <defs>
            <linearGradient id="syrupGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#9F1239" />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="588" height="233" rx="16" fill="#0B1528" stroke="#F4A261" strokeOpacity="0.45" strokeWidth="2.5" />

          {/* 左側高台與紅色糖漿來源槽（液面 Y=115） */}
          <rect x="48" y="162" width="160" height="60" rx="6" fill="#451A03" stroke="#D97706" strokeWidth="1.5" />
          <rect x="66" y="72" width="124" height="90" rx="8" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="70" y="115" width="116" height="44" rx="4" fill="url(#syrupGrad)" />
          <line x1="40" y1="115" x2="555" y2="115" stroke="#72EFDD" strokeOpacity="0.35" strokeDasharray="6 5" />
          <text x="546" y="109" textAnchor="end" fill="#72EFDD" fontSize="10" fontWeight="bold">來源液面基準線</text>

          {/* 中央薑餅牆 */}
          <rect x="248" y="64" width="44" height="158" rx="6" fill="#78350F" stroke="#FDE68A" strokeWidth="2" />
          <text x="270" y="148" textAnchor="middle" fill="#FEF3C7" fontSize="11" fontWeight="bold" writingMode="tb">薑餅牆</text>

          {/* 右側目標量杯 */}
          <rect x="380" y="138" width="136" height="84" rx="8" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect
            x="384"
            y={solved || isFlowing ? 162 : 210}
            width="128"
            height={solved || isFlowing ? 56 : 8}
            rx="4"
            fill="url(#syrupGrad)"
            style={{ transition: 'all 600ms ease' }}
          />
          <line x1="384" y1="164" x2="416" y2="164" stroke="#72EFDD" strokeWidth="2" />
          <text x="422" y="168" fill="#72EFDD" fontSize="10" fontWeight="bold">解鎖刻度</text>

          {/* 跨牆透明虹吸軟管 */}
          <path
            d={`M 135 148 L 135 46 Q 135 28 160 28 L 320 28 Q 345 28 345 48 L 345 ${outletY} Q 345 ${outletY + 14} 366 ${outletY + 14} L 420 ${outletY + 14}`}
            fill="none"
            stroke="#94A3B8"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d={`M 135 148 L 135 46 Q 135 28 160 28 L 320 28 Q 345 28 345 48 L 345 ${outletY} Q 345 ${outletY + 14} 366 ${outletY + 14} L 420 ${outletY + 14}`}
            fill="none"
            stroke={tubeFilled ? '#F43F5E' : '#1E293B'}
            strokeWidth="7"
            strokeLinecap="round"
          />
          {isFlowing && (
            <>
              <path
                d={`M 135 148 L 135 46 Q 135 28 160 28 L 320 28 Q 345 28 345 48 L 345 ${outletY} Q 345 ${outletY + 14} 366 ${outletY + 14} L 420 ${outletY + 14}`}
                fill="none"
                stroke="#FFE4E6"
                strokeWidth="2.5"
                strokeDasharray="6 8"
                className="animate-current-flow"
              />
              <line x1="420" y1={outletY + 14} x2="420" y2="212" stroke="#FB7185" strokeWidth="5" strokeDasharray="6 4" className="animate-current-flow" />
            </>
          )}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(audioMode);
            setTubeFilled((v) => !v);
          }}
          className={`h-10 px-4 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            tubeFilled ? 'bg-[#72EFDD]/20 border-[#72EFDD] text-[#72EFDD]' : 'bg-[#0F172A]/85 border-[#F4A261]/50 text-[#FDF6E3]'
          }`}
        >
          <Droplets className="w-4 h-4" />
          {tubeFilled ? '虹吸管狀態：已注滿糖漿' : '虹吸管狀態：空管（點我注滿）'}
        </button>

        <label className="flex-1 min-w-[180px] flex items-center gap-2 bg-[#0F172A]/85 border border-[#FDF6E3]/15 rounded-xl px-3.5 h-10 text-xs">
          <span className="shrink-0 font-bold text-[#F4A261]">
            出水口高度：{outletY < 105 ? '高於液面' : outletY <= 132 ? '與液面等高' : '低於液面 ✓'}
          </span>
          <input
            type="range"
            min={75}
            max={175}
            value={outletY}
            onChange={(e) => setOutletY(Number(e.target.value))}
            className="w-full accent-[#72EFDD] cursor-pointer"
          />
        </label>

        <button
          type="button"
          onClick={handleVerify}
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#F4A261] to-[#E76F51] text-[#16213E] font-black text-xs cursor-pointer hover:brightness-110"
        >
          啟動虹吸驗證
        </button>
      </div>

      <div className={`rounded-xl p-3 text-xs flex items-center gap-2 border ${solved ? 'bg-[#1B4332]/70 border-[#72EFDD]' : 'bg-[#0F172A]/80 border-[#F4A261]/30'}`}>
        {solved ? <CheckCircle2 className="w-4 h-4 text-[#72EFDD] shrink-0" /> : <Sparkles className="w-4 h-4 text-[#F4A261] shrink-0" />}
        <span>{feedback}</span>
      </div>
    </div>
  );
}
