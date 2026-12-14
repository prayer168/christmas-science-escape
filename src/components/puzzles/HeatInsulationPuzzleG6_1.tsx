import { useState } from 'react';
import { Thermometer, CheckCircle2, Sparkles } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { useGameStore } from '../../store/gameStore';

interface PuzzleProps {
  onSolved: () => void;
  onAttempt: () => void;
}

export function HeatInsulationPuzzleG6_1({ onSolved, onAttempt }: PuzzleProps) {
  const { audioMode } = useGameStore();
  const [wall, setWall] = useState<'metal' | 'vacuum'>('metal');
  const [lid, setLid] = useState<'open' | 'sealed'>('open');
  const [lining, setLining] = useState<'black' | 'silver'>('black');
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState(
    '熱恆由高溫流向低溫！同時阻斷「熱傳導、熱對流、熱輻射」，讓 80°C 熱可可 30 分鐘後維持在 65°C 以上！'
  );

  // 模擬 30 分鐘後的保溫溫度
  const finalTemp = 34 + (wall === 'vacuum' ? 16 : 0) + (lid === 'sealed' ? 14 : 0) + (lining === 'silver' ? 10 : 0);

  const handleTest = () => {
    onAttempt();
    if (finalTemp >= 65) {
      setSolved(true);
      soundEngine.playSparkle(audioMode);
      setFeedback(`✓ 完美保溫！溫度穩穩守在 ${finalTemp}°C（目標 ≥65°C），三重隔熱成功鎖住熱能！`);
      onSolved();
    } else {
      soundEngine.playError(audioMode);
      const leaks = [
        wall === 'metal' ? '金屬杯壁快速熱傳導散熱' : null,
        lid === 'open' ? '無蓋導致熱氣上升對流散失' : null,
        lining === 'black' ? '深色霧面加速熱輻射散失' : null,
      ].filter(Boolean);
      setFeedback(`✕ 30 分鐘後跌到 ${finalTemp}°C！熱量流失原因：${leaks.join('、')}。`);
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl overflow-hidden border border-[#F4A261]/35 bg-[#091326]">
        <svg viewBox="0 0 600 225" className="w-full h-auto block" role="img" aria-label="極地熱可可保溫剖面圖">
          <rect x="6" y="6" width="588" height="213" rx="16" fill="#0B1528" stroke="#F4A261" strokeOpacity="0.45" strokeWidth="2.5" />

          {/* 保溫瓶剖面 */}
          <g transform="translate(185, 42)">
            {/* 外壁（金屬 vs 真空隔熱層） */}
            <rect
              x="0"
              y="26"
              width="140"
              height="136"
              rx="18"
              fill={wall === 'vacuum' ? '#1E293B' : '#64748B'}
              stroke={wall === 'vacuum' ? '#72EFDD' : '#EF4444'}
              strokeWidth="4"
            />
            {/* 內膽（亮銀反射層 vs 霧黑） */}
            <rect
              x="16"
              y="38"
              width="108"
              height="112"
              rx="12"
              fill={lining === 'silver' ? '#E2E8F0' : '#1E1B18'}
              stroke="#94A3B8"
              strokeWidth="2"
            />
            {/* 80°C 熱可可 */}
            <rect x="22" y="64" width="96" height="80" rx="8" fill="#7C2D12" />
            <text x="70" y="108" textAnchor="middle" fill="#FEF3C7" fontSize="13" fontWeight="900">熱可可</text>

            {/* 杯蓋（開 vs 緊密加蓋） */}
            {lid === 'sealed' ? (
              <rect x="10" y="10" width="120" height="22" rx="8" fill="#D97706" stroke="#FEF3C7" strokeWidth="2" />
            ) : (
              <g>
                <path d="M 45 50 Q 50 20 45 4 M 70 50 Q 75 20 70 4 M 95 50 Q 100 20 95 4" fill="none" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="4 4" className="animate-current-flow" />
                <text x="70" y="-4" textAnchor="middle" fill="#EF4444" fontSize="10" fontWeight="bold">熱對流散失 ↑</text>
              </g>
            )}

            {/* 傳導熱流箭頭 */}
            {wall === 'metal' && (
              <>
                <line x1="-8" y1="95" x2="-48" y2="95" stroke="#EF4444" strokeWidth="3" strokeDasharray="5 4" className="animate-current-flow" />
                <text x="-52" y="98" textAnchor="end" fill="#EF4444" fontSize="10" fontWeight="bold">傳導散熱 ←</text>
              </>
            )}

            {/* 輻射波 */}
            {lining === 'black' && (
              <>
                <line x1="148" y1="95" x2="188" y2="95" stroke="#FB923C" strokeWidth="3" strokeDasharray="5 4" className="animate-current-flow" />
                <text x="192" y="98" fill="#FB923C" fontSize="10" fontWeight="bold">→ 熱輻射散失</text>
              </>
            )}
          </g>

          {/* 右側保溫模擬讀數 */}
          <g transform="translate(462, 42)">
            <rect x="0" y="0" width="110" height="142" rx="14" fill="#0F172A" stroke={finalTemp >= 65 ? '#72EFDD' : '#F4A261'} strokeWidth="2" />
            <text x="55" y="26" textAnchor="middle" fill="#94A3B8" fontSize="10" fontWeight="bold">30 分鐘後溫度</text>
            <text x="55" y="76" textAnchor="middle" fill={finalTemp >= 65 ? '#72EFDD' : '#F4A261'} fontSize="30" fontWeight="900">
              {finalTemp}°C
            </text>
            <text x="55" y="106" textAnchor="middle" fill="#FDF6E3" fontSize="10">目標：≥ 65°C</text>
            <text x="55" y="128" textAnchor="middle" fill={finalTemp >= 65 ? '#4ADE80' : '#EF4444'} fontSize="11" fontWeight="bold">
              {finalTemp >= 65 ? '保溫達標 ✓' : '失溫過快'}
            </text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => { soundEngine.playClick(audioMode); setWall((w) => (w === 'metal' ? 'vacuum' : 'metal')); }}
          className={`h-10 rounded-xl border text-xs font-bold cursor-pointer ${wall === 'vacuum' ? 'bg-[#72EFDD]/20 border-[#72EFDD] text-[#72EFDD]' : 'bg-[#0F172A]/85 border-white/15 text-[#FDF6E3]'}`}
        >
          杯壁：{wall === 'vacuum' ? '真空隔熱（防傳導）' : '薄金屬（導熱快）'}
        </button>

        <button
          type="button"
          onClick={() => { soundEngine.playClick(audioMode); setLid((l) => (l === 'open' ? 'sealed' : 'open')); }}
          className={`h-10 rounded-xl border text-xs font-bold cursor-pointer ${lid === 'sealed' ? 'bg-[#72EFDD]/20 border-[#72EFDD] text-[#72EFDD]' : 'bg-[#0F172A]/85 border-white/15 text-[#FDF6E3]'}`}
        >
          杯蓋：{lid === 'sealed' ? '緊密杯蓋（防對流）' : '敞開無蓋'}
        </button>

        <button
          type="button"
          onClick={() => { soundEngine.playClick(audioMode); setLining((n) => (n === 'black' ? 'silver' : 'black')); }}
          className={`h-10 rounded-xl border text-xs font-bold cursor-pointer ${lining === 'silver' ? 'bg-[#72EFDD]/20 border-[#72EFDD] text-[#72EFDD]' : 'bg-[#0F172A]/85 border-white/15 text-[#FDF6E3]'}`}
        >
          內壁：{lining === 'silver' ? '亮銀反射（防輻射）' : '霧黑表面'}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleTest}
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#F4A261] to-[#E76F51] text-[#16213E] font-black text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Thermometer className="w-4 h-4" />
          執行極地保溫測試
        </button>
        <div className={`flex-1 min-w-[200px] rounded-xl p-2.5 text-xs flex items-center gap-2 border ${solved ? 'bg-[#1B4332]/70 border-[#72EFDD]' : 'bg-[#0F172A]/80 border-[#F4A261]/30'}`}>
          {solved ? <CheckCircle2 className="w-4 h-4 text-[#72EFDD] shrink-0" /> : <Sparkles className="w-4 h-4 text-[#F4A261] shrink-0" />}
          <span>{feedback}</span>
        </div>
      </div>
    </div>
  );
}
