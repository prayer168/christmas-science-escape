import { useState } from 'react';
import { Wind, Flame, CheckCircle2, Sparkles } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { useGameStore } from '../../store/gameStore';

interface PuzzleProps {
  onSolved: () => void;
  onAttempt: () => void;
}

export function AirDissolvePuzzleG3_2({ onSolved, onAttempt }: PuzzleProps) {
  const { audioMode } = useGameStore();
  const [valveOpen, setValveOpen] = useState(false);
  const [temp, setTemp] = useState(12);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState(
    '倒扣玻璃罩內被空氣佔滿，水進不去！先打開黃銅排氣閥排出空氣，再調高水溫加速溶解糖霜！'
  );

  const waterFlooded = valveOpen;
  const sugarOpacity = waterFlooded ? Math.max(0, 1 - (temp - 10) / 55) : 1;

  const handleToggleValve = () => {
    const next = !valveOpen;
    setValveOpen(next);
    soundEngine.playClick(audioMode);
    if (next) {
      setFeedback('🫧 氣泡咕嚕咕嚕排出！空氣騰出空間後，水湧進玻璃罩淹沒糖霜密碼卡了！現在調高水溫溶解糖霜！');
    } else {
      setFeedback('排氣閥關閉，空氣重新阻擋水流進入。');
    }
  };

  const handleVerify = () => {
    onAttempt();
    if (!valveOpen) {
      soundEngine.playError(audioMode);
      setFeedback('✕ 排氣閥沒打開！空氣佔滿玻璃罩空間，熱水根本進不去碰到糖霜喔！');
      return;
    }
    if (temp < 60) {
      soundEngine.playError(audioMode);
      setFeedback(`✕ 目前水溫僅 ${temp}°C，糖霜溶解得太慢了！再把水溫調高到 65°C 以上吧！`);
      return;
    }
    soundEngine.playSparkle(audioMode);
    setSolved(true);
    setFeedback('✓ 糖霜在高溫熱水中快速均勻溶解（重量並未消失），底下的星光密碼「7-4-2」清晰浮現！');
    onSolved();
  };

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl overflow-hidden border border-[#F4A261]/35 bg-[#091326]">
        <svg viewBox="0 0 600 245" className="w-full h-auto block" role="img" aria-label="氣壓罩與熱可可溶解槽">
          <defs>
            <linearGradient id="tankWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={temp >= 60 ? '#FB923C' : '#38BDF8'} stopOpacity="0.65" />
              <stop offset="100%" stopColor={temp >= 60 ? '#9A3412' : '#0369A1'} stopOpacity="0.88" />
            </linearGradient>
            <linearGradient id="brassPipe" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>

          <rect x="6" y="6" width="588" height="233" rx="16" fill="#0B1528" stroke="url(#brassPipe)" strokeWidth="2.5" />

          {/* 外部大水槽 */}
          <rect x="95" y="75" width="410" height="145" rx="12" fill="url(#tankWater)" stroke="#94A3B8" strokeWidth="2" />

          {/* 倒扣玻璃氣壓罩 */}
          <path
            d="M 210 212 L 210 68 Q 210 42 300 42 Q 390 42 390 68 L 390 212"
            fill={waterFlooded ? 'rgba(56, 189, 248, 0.15)' : '#0B1528'}
            stroke="#E2E8F0"
            strokeWidth="3"
          />

          {/* 罩內水位變化 */}
          <rect
            x="213"
            y={waterFlooded ? 76 : 196}
            width="174"
            height={waterFlooded ? 136 : 16}
            fill="url(#tankWater)"
            style={{ transition: 'all 550ms ease-out' }}
          />

          {/* 頂部黃銅排氣閥與上升氣泡 */}
          <rect x="288" y="22" width="24" height="22" rx="4" fill="url(#brassPipe)" />
          <circle cx="300" cy="22" r="9" fill={valveOpen ? '#72EFDD' : '#9B2226'} stroke="#FEF3C7" strokeWidth="2" />
          {valveOpen && (
            <>
              <circle cx="292" cy="58" r="4" fill="#E0F2FE" className="animate-bubble" />
              <circle cx="306" cy="64" r="3" fill="#E0F2FE" className="animate-bubble" style={{ animationDelay: '0.6s' }} />
              <circle cx="300" cy="48" r="3.5" fill="#72EFDD" className="animate-bubble" style={{ animationDelay: '1.2s' }} />
            </>
          )}

          {/* 密碼卡與糖霜層 */}
          <g transform="translate(245, 118)">
            <rect x="0" y="0" width="110" height="58" rx="8" fill="#1E293B" stroke="#F4A261" strokeWidth="2" />
            <text x="55" y="36" textAnchor="middle" fill="#72EFDD" fontSize="22" fontWeight="900" letterSpacing="4">
              7-4-2
            </text>
            {/* 白色糖霜覆蓋（隨熱水溶解變透明） */}
            <rect
              x="3"
              y="3"
              width="104"
              height="52"
              rx="6"
              fill="#F8FAFC"
              fillOpacity={sugarOpacity}
              style={{ transition: 'fill-opacity 400ms ease' }}
            />
            {sugarOpacity > 0.35 && (
              <text x="55" y="34" textAnchor="middle" fill="#475569" fontSize="12" fontWeight="bold" fillOpacity={sugarOpacity}>
                厚重糖霜覆蓋
              </text>
            )}
          </g>

          {/* 右側溫度計讀數 */}
          <g transform="translate(532, 74)">
            <rect x="0" y="0" width="38" height="140" rx="19" fill="#0F172A" stroke="#F4A261" strokeWidth="2" />
            <rect
              x="12"
              y={112 - (temp / 85) * 90}
              width="14"
              height={(temp / 85) * 90 + 14}
              rx="7"
              fill={temp >= 60 ? '#EF4444' : '#38BDF8'}
            />
            <text x="19" y="156" textAnchor="middle" fill="#FDF6E3" fontSize="11" fontWeight="900">
              {temp}°C
            </text>
          </g>
        </svg>
      </div>

      {/* 控制列 */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleToggleValve}
          className={`h-10 px-4 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
            valveOpen
              ? 'bg-[#72EFDD]/20 border-[#72EFDD] text-[#72EFDD]'
              : 'bg-[#9B2226]/35 border-[#F4A261] text-[#FDF6E3]'
          }`}
        >
          <Wind className="w-4 h-4" />
          {valveOpen ? '排氣閥：已開啟（排出空氣）' : '排氣閥：緊閉（點擊排氣）'}
        </button>

        <label className="flex-1 min-w-[180px] flex items-center gap-2.5 bg-[#0F172A]/85 border border-[#FDF6E3]/15 rounded-xl px-3.5 h-10 text-xs">
          <Flame className={`w-4 h-4 shrink-0 ${temp >= 60 ? 'text-[#F97316]' : 'text-[#38BDF8]'}`} />
          <span className="shrink-0 font-bold text-[#FDF6E3]">水溫 {temp}°C</span>
          <input
            type="range"
            min={5}
            max={85}
            value={temp}
            onChange={(e) => setTemp(Number(e.target.value))}
            className="w-full accent-[#F4A261] cursor-pointer"
          />
        </label>

        <button
          type="button"
          onClick={handleVerify}
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#F4A261] to-[#E76F51] text-[#16213E] font-black text-xs cursor-pointer hover:brightness-110"
        >
          讀取密碼解鎖
        </button>
      </div>

      <div className={`rounded-xl p-3 text-xs flex items-center gap-2 border ${solved ? 'bg-[#1B4332]/70 border-[#72EFDD]' : 'bg-[#0F172A]/80 border-[#F4A261]/30'}`}>
        {solved ? <CheckCircle2 className="w-4 h-4 text-[#72EFDD] shrink-0" /> : <Sparkles className="w-4 h-4 text-[#F4A261] shrink-0" />}
        <span>{feedback}</span>
      </div>
    </div>
  );
}
