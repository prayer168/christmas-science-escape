import { useState } from 'react';
import { Moon, CheckCircle2, Sparkles } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { useGameStore } from '../../store/gameStore';

interface PuzzleProps {
  onSolved: () => void;
  onAttempt: () => void;
}

const PHASES = [
  { id: 'new', name: '朔（新月・全暗）' },
  { id: 'first', name: '上弦月（右半亮）' },
  { id: 'full', name: '望（滿月・全亮）' },
  { id: 'last', name: '下弦月（左半亮）' },
] as const;

function MoonDisc({ phaseId, cx, cy, r }: { phaseId: string; cx: number; cy: number; r: number }) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle cx="0" cy="0" r={r} fill="#1E293B" stroke="#F4A261" strokeWidth="2.5" />
      {phaseId === 'full' && <circle cx="0" cy="0" r={r - 2} fill="#FEF08A" />}
      {phaseId === 'first' && (
        <path d={`M 0 ${-(r - 2)} A ${r - 2} ${r - 2} 0 0 1 0 ${r - 2} Z`} fill="#FEF08A" />
      )}
      {phaseId === 'last' && (
        <path d={`M 0 ${-(r - 2)} A ${r - 2} ${r - 2} 0 0 0 0 ${r - 2} Z`} fill="#FEF08A" />
      )}
    </g>
  );
}

export function MoonPhasePuzzleG4_3({ onSolved, onAttempt }: PuzzleProps) {
  const { audioMode } = useGameStore();
  const [slot1, setSlot1] = useState(0); // 目標：農曆初八 -> 1 (first: 右半亮)
  const [slot2, setSlot2] = useState(3); // 目標：農曆十五 -> 2 (full: 滿月)
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState(
    '轉動黃銅星盤，為「農曆初八」與「農曆十五」對準臺灣（北半球）正確亮面方向的月相！'
  );

  const handleVerify = () => {
    onAttempt();
    if (slot1 === 1 && slot2 === 2) {
      soundEngine.playSparkle(audioMode);
      setSolved(true);
      setFeedback('✓ 星盤鎖咔嗒對齊！農曆初八為上弦月（右亮）、十五為滿月，皆源自月球反射太陽光之相對角度！');
      onSolved();
    } else if (slot1 === 3) {
      soundEngine.playError(audioMode);
      setFeedback('✕ 左半邊亮是農曆廿二、廿三的「下弦月」喔！在臺灣上半月（初八）是從「右邊」先亮起來的！');
    } else {
      soundEngine.playError(audioMode);
      setFeedback('✕ 星盤尚未對準！口訣：初一朔 → 初七八上弦（右亮）→ 十五望（滿月）。');
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl overflow-hidden border border-[#F4A261]/40 bg-[#081022]">
        <svg viewBox="0 0 600 235" className="w-full h-auto block" role="img" aria-label="北極天文台黃銅月相星盤鎖">
          <defs>
            <linearGradient id="astrolabeGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="588" height="223" rx="16" fill="#091226" stroke="url(#astrolabeGold)" strokeWidth="2.5" />

          {/* 背景星軌裝飾 */}
          <circle cx="195" cy="118" r="82" fill="none" stroke="#F4A261" strokeOpacity="0.25" strokeDasharray="5 5" />
          <circle cx="405" cy="118" r="82" fill="none" stroke="#72EFDD" strokeOpacity="0.25" strokeDasharray="5 5" />

          {/* 鎖孔 1：農曆初八 */}
          <text x="195" y="34" textAnchor="middle" fill="#F4A261" fontSize="13" fontWeight="900">星盤鎖 A：農曆初八</text>
          <MoonDisc phaseId={PHASES[slot1].id} cx={195} cy={116} r={54} />
          <text x="195" y="198" textAnchor="middle" fill="#FDF6E3" fontSize="12" fontWeight="bold">
            {PHASES[slot1].name}
          </text>

          {/* 鎖孔 2：農曆十五 */}
          <text x="405" y="34" textAnchor="middle" fill="#72EFDD" fontSize="13" fontWeight="900">星盤鎖 B：農曆十五</text>
          <MoonDisc phaseId={PHASES[slot2].id} cx={405} cy={116} r={54} />
          <text x="405" y="198" textAnchor="middle" fill="#FDF6E3" fontSize="12" fontWeight="bold">
            {PHASES[slot2].name}
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(audioMode);
            setSlot1((s) => (s + 1) % PHASES.length);
          }}
          className="h-10 px-4 rounded-xl bg-[#0F172A]/85 border border-[#F4A261]/55 text-xs font-bold text-[#F4A261] flex items-center gap-1.5 cursor-pointer hover:bg-[#F4A261]/15"
        >
          <Moon className="w-4 h-4" />
          旋轉初八星盤
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(audioMode);
            setSlot2((s) => (s + 1) % PHASES.length);
          }}
          className="h-10 px-4 rounded-xl bg-[#0F172A]/85 border border-[#72EFDD]/55 text-xs font-bold text-[#72EFDD] flex items-center gap-1.5 cursor-pointer hover:bg-[#72EFDD]/15"
        >
          <Moon className="w-4 h-4" />
          旋轉十五星盤
        </button>

        <button
          type="button"
          onClick={handleVerify}
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#F4A261] to-[#E76F51] text-[#16213E] font-black text-xs cursor-pointer hover:brightness-110 ml-auto"
        >
          驗證星盤鎖
        </button>
      </div>

      <div className={`rounded-xl p-3 text-xs flex items-center gap-2 border ${solved ? 'bg-[#1B4332]/70 border-[#72EFDD]' : 'bg-[#0F172A]/80 border-[#F4A261]/30'}`}>
        {solved ? <CheckCircle2 className="w-4 h-4 text-[#72EFDD] shrink-0" /> : <Sparkles className="w-4 h-4 text-[#F4A261] shrink-0" />}
        <span>{feedback}</span>
      </div>
    </div>
  );
}
