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
  const [outletY, setOutletY] = useState(95);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState(
    '觀察左側細管毛細爬得更高！接著先將虹吸管注滿糖漿，並將右側出水口降到「低於左側來源液面」啟動虹吸！'
  );

  const isFlowing = tubeFilled && outletY > 132;
  // 流體體積守恆（等寬容器：A_src=116, A_dst=116 → 左降 24px、右升 24px）
  const transferred = solved || isFlowing;
  const srcLiquidY = transferred ? 131 : 107;
  const srcLiquidH = transferred ? 28 : 52;
  const dstLiquidY = transferred ? 186 : 210;
  const dstLiquidH = transferred ? 32 : 8;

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
    setFeedback('✓ 虹吸成功！左側來源槽液面同步下降、右側量杯等量上升（總液量守恆），精準到達解鎖刻度！');
    onSolved();
  };

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl overflow-hidden border border-[#F4A261]/35 bg-[#091326]">
        <svg viewBox="0 0 600 245" className="w-full h-auto block" role="img" aria-label="薑餅屋毛細與虹吸糖漿管線（流體體積守恆）">
          <defs>
            <linearGradient id="syrupGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#9F1239" />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="588" height="233" rx="16" fill="#0B1528" stroke="#F4A261" strokeOpacity="0.45" strokeWidth="2.5" />

          {/* 左側高台與紅色糖漿來源槽（含粗細毛細管對照＋體積守恆液面下降） */}
          <rect x="48" y="162" width="160" height="60" rx="6" fill="#451A03" stroke="#D97706" strokeWidth="1.5" />
          <rect x="66" y="68" width="124" height="94" rx="8" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect
            x="70"
            y={srcLiquidY}
            width="116"
            height={srcLiquidH}
            rx="4"
            fill="url(#syrupGrad)"
            style={{ transition: 'all 650ms ease' }}
          />
          {/* 毛細現象對照：左細管爬更高、右粗管較低 */}
          <rect x="82" y="54" width="6" height="92" rx="2" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <rect x="83" y="72" width="4" height="74" fill="#FDA4AF" />
          <rect x="96" y="54" width="14" height="92" rx="2" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <rect x="98" y="96" width="10" height="50" fill="#FB7185" />
          <text x="96" y="46" textAnchor="middle" fill="#FDA4AF" fontSize="9" fontWeight="bold">細管毛細高</text>

          <line x1="40" y1={srcLiquidY} x2="555" y2={srcLiquidY} stroke="#72EFDD" strokeOpacity="0.35" strokeDasharray="6 5" />
          <text x="546" y={srcLiquidY - 6} textAnchor="end" fill="#72EFDD" fontSize="10" fontWeight="bold">來源液面基準線</text>

          {/* 中央薑餅牆 */}
          <rect x="248" y="64" width="44" height="158" rx="6" fill="#78350F" stroke="#FDE68A" strokeWidth="2" />
          <text x="270" y="148" textAnchor="middle" fill="#FEF3C7" fontSize="11" fontWeight="bold" writingMode="tb">薑餅牆</text>

          {/* 右側等寬目標量杯（ΔV 與左側相等） */}
          <rect x="380" y="138" width="124" height="84" rx="8" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect
            x="384"
            y={dstLiquidY}
            width="116"
            height={dstLiquidH}
            rx="4"
            fill="url(#syrupGrad)"
            style={{ transition: 'all 650ms ease' }}
          />
          <line x1="384" y1="186" x2="416" y2="186" stroke="#72EFDD" strokeWidth="2" />
          <text x="422" y="190" fill="#72EFDD" fontSize="10" fontWeight="bold">解鎖刻度</text>

          {/* 跨牆透明虹吸軟管 */}
          <path
            d={`M 145 152 L 145 46 Q 145 28 168 28 L 320 28 Q 345 28 345 48 L 345 ${outletY} Q 345 ${outletY + 14} 366 ${outletY + 14} L 420 ${outletY + 14}`}
            fill="none"
            stroke="#94A3B8"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d={`M 145 152 L 145 46 Q 145 28 168 28 L 320 28 Q 345 28 345 48 L 345 ${outletY} Q 345 ${outletY + 14} 366 ${outletY + 14} L 420 ${outletY + 14}`}
            fill="none"
            stroke={tubeFilled ? '#F43F5E' : '#1E293B'}
            strokeWidth="7"
            strokeLinecap="round"
          />
          {isFlowing && (
            <>
              <path
                d={`M 145 152 L 145 46 Q 145 28 168 28 L 320 28 Q 345 28 345 48 L 345 ${outletY} Q 345 ${outletY + 14} 366 ${outletY + 14} L 420 ${outletY + 14}`}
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
