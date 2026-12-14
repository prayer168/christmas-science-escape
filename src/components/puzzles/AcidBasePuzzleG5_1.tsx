import { useState } from 'react';
import { ShieldAlert, CheckCircle2, Droplets } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { useGameStore } from '../../store/gameStore';

type PhType = 'acid' | 'neutral' | 'base';

interface Bottle {
  id: 'A' | 'B' | 'C';
  name: string;
  actual: PhType;
  liquidTop: string;
  liquidBottom: string;
  resultLabel: string;
  symbol: string;
}

const BOTTLES: Bottle[] = [
  { id: 'A', name: '魔藥 A', actual: 'base', liquidTop: '#5EEAD4', liquidBottom: '#0F766E', resultLabel: '藍綠', symbol: '■ 鹼' },
  { id: 'B', name: '魔藥 B', actual: 'acid', liquidTop: '#FDA4AF', liquidBottom: '#BE123C', resultLabel: '粉紅', symbol: '▲ 酸' },
  { id: 'C', name: '魔藥 C', actual: 'neutral', liquidTop: '#D8B4FE', liquidBottom: '#6B21A8', resultLabel: '紫色', symbol: '● 中' },
];

interface AcidBasePuzzleProps {
  onSolved: () => void;
  onAttempt: () => void;
}

export function AcidBasePuzzleG5_1({ onSolved, onAttempt }: AcidBasePuzzleProps) {
  const { audioMode } = useGameStore();
  const [tested, setTested] = useState<Record<string, boolean>>({});
  const [guesses, setGuesses] = useState<Record<string, PhType | ''>>({ A: '', B: '', C: '' });
  const [feedback, setFeedback] = useState<string>('滴入紫色高麗菜汁觀察變色，再依 ▲酸／●中／■鹼 歸位。');
  const [solved, setSolved] = useState(false);

  const handleTest = (id: string) => {
    soundEngine.playClick(audioMode);
    setTested((prev) => ({ ...prev, [id]: true }));
  };

  const handleUnsafeTaste = () => {
    soundEngine.playError(audioMode);
    onAttempt();
    setFeedback('⚠️ 安全規範：未知水溶液絕對不可品嚐，請使用指示劑檢驗！');
  };

  const handleSubmit = () => {
    onAttempt();
    if (!tested.A || !tested.B || !tested.C) {
      soundEngine.playError(audioMode);
      setFeedback('請先為三瓶魔藥都滴入紫色高麗菜汁！');
      return;
    }
    if (BOTTLES.every((b) => guesses[b.id] === b.actual)) {
      setSolved(true);
      soundEngine.playSparkle(audioMode);
      setFeedback('✓ 分類正確！A 鹼性（■）、B 酸性（▲）、C 中性（●），淨化閥已開啟。');
      onSolved();
    } else {
      soundEngine.playError(audioMode);
      setFeedback('✕ 顏色與性質未對齊：酸→粉紅(▲)、中→紫(●)、鹼→藍綠(■)。');
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-3 gap-3">
        {BOTTLES.map((bottle) => {
          const isTested = !!tested[bottle.id];
          return (
            <div
              key={bottle.id}
              className="rounded-2xl bg-[#0B1224]/90 border border-[#F4A261]/30 p-3 flex flex-col items-center gap-2.5"
            >
              {/* 商業級精細玻璃錐形瓶 SVG（含玻璃反光與動態上升氣泡） */}
              <svg viewBox="0 0 120 130" className="w-24 h-28" role="img" aria-label={bottle.name}>
                <defs>
                  <linearGradient id={`liq_${bottle.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isTested ? bottle.liquidTop : '#CBD5E1'} stopOpacity={isTested ? 0.92 : 0.3} />
                    <stop offset="100%" stopColor={isTested ? bottle.liquidBottom : '#64748B'} stopOpacity={isTested ? 0.95 : 0.35} />
                  </linearGradient>
                </defs>
                {/* 瓶塞 */}
                <rect x="47" y="8" width="26" height="12" rx="3" fill="#B45309" />
                {/* 瓶內液體 */}
                <path
                  d={isTested ? 'M 33 70 L 87 70 L 100 112 Q 102 120 92 120 L 28 120 Q 18 120 20 112 Z' : 'M 38 82 L 82 82 L 98 112 Q 100 120 90 120 L 30 120 Q 20 120 22 112 Z'}
                  fill={`url(#liq_${bottle.id})`}
                />
                {/* 動態氣泡 */}
                {isTested && (
                  <>
                    <circle cx="48" cy="108" r="3" fill="#FFFFFF" className="animate-bubble" />
                    <circle cx="68" cy="112" r="2.5" fill="#FFFFFF" className="animate-bubble" style={{ animationDelay: '0.8s' }} />
                    <circle cx="58" cy="102" r="2" fill="#FFFFFF" className="animate-bubble" style={{ animationDelay: '1.5s' }} />
                  </>
                )}
                {/* 玻璃輪廓與高光 */}
                <path
                  d="M 46 20 L 46 46 L 18 110 Q 14 122 28 122 L 92 122 Q 106 122 102 110 L 74 46 L 74 20 Z"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeOpacity="0.7"
                  strokeWidth="2.5"
                />
                <path d="M 32 106 L 48 56" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
              </svg>

              <div className="text-center">
                <div className="text-xs font-black text-[#FDF6E3]">{bottle.name}</div>
                <div className="text-[11px] text-[#72EFDD] font-bold">
                  {isTested ? `${bottle.resultLabel}（${bottle.symbol}）` : '無色液體'}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleTest(bottle.id)}
                className="w-full h-9 rounded-xl bg-[#72EFDD]/15 hover:bg-[#72EFDD]/25 border border-[#72EFDD]/50 text-[#72EFDD] text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Droplets className="w-3.5 h-3.5" />
                {isTested ? '已檢測' : '滴指示劑'}
              </button>

              <div className="grid grid-cols-3 gap-1 w-full">
                {(
                  [
                    { val: 'acid', label: '▲酸' },
                    { val: 'neutral', label: '●中' },
                    { val: 'base', label: '■鹼' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick(audioMode);
                      setGuesses((g) => ({ ...g, [bottle.id]: opt.val }));
                    }}
                    className={`h-9 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                      guesses[bottle.id] === opt.val
                        ? 'bg-[#F4A261] text-[#16213E] border-[#F4A261]'
                        : 'bg-[#16213E] text-[#FDF6E3]/80 border-[#FDF6E3]/15'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleSubmit}
          className="h-11 px-5 rounded-xl bg-gradient-to-r from-[#F4A261] to-[#E76F51] text-[#16213E] font-black text-xs sm:text-sm cursor-pointer hover:brightness-110"
        >
          確認歸位
        </button>
        <button
          type="button"
          onClick={handleUnsafeTaste}
          className="h-11 px-3 rounded-xl bg-[#9B2226]/30 border border-[#9B2226] text-xs text-[#FDF6E3]/85 flex items-center gap-1.5 cursor-pointer"
        >
          <ShieldAlert className="w-4 h-4 text-[#F4A261]" />
          試喝？
        </button>
        <div className="flex-1 min-w-[200px] rounded-xl px-3.5 py-2.5 bg-[#0F172A]/80 border border-[#F4A261]/25 text-xs text-[#FDF6E3]/90 flex items-center gap-2">
          <CheckCircle2 className={`w-4 h-4 shrink-0 ${solved ? 'text-[#72EFDD]' : 'text-[#F4A261]'}`} />
          <span>{feedback}</span>
        </div>
      </div>
    </div>
  );
}
