import { useState } from 'react';
import { Magnet, RotateCw, CheckCircle2, Sparkles } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { useGameStore } from '../../store/gameStore';

interface PuzzleProps {
  onSolved: () => void;
  onAttempt: () => void;
}

type TestItem = 'gold' | 'aluminum' | 'iron';

export function MagnetPuzzleG3_1({ onSolved, onAttempt }: PuzzleProps) {
  const { audioMode } = useGameStore();
  const [testedItem, setTestedItem] = useState<TestItem | null>(null);
  const [ironFound, setIronFound] = useState(false);
  const [handPole, setHandPole] = useState<'N' | 'S'>('S');
  const [sleighX, setSleighX] = useState(195);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState(
    '先測試磁鐵能吸引哪種金屬，再切換手中磁鐵磁極，利用「同極相斥」把冰道雪橇推進右側門鎖！'
  );

  const handleTestItem = (item: TestItem) => {
    setTestedItem(item);
    onAttempt();
    if (item === 'iron') {
      setIronFound(true);
      soundEngine.playSparkle(audioMode);
      setFeedback('✓ 鐵鑰匙「喀噠」吸住了！磁鐵只會吸引含鐵、鈷、鎳的物質。現在可以推動冰道雪橇了！');
    } else {
      soundEngine.playError(audioMode);
      setFeedback(
        item === 'gold'
          ? '✕ 金幣雖然亮晶晶，但不含鐵，磁鐵完全吸不起來喔！'
          : '✕ 鋁鈴鐺是非鐵金屬，磁鐵對它沒有吸引力喔！'
      );
    }
  };

  const handlePush = () => {
    onAttempt();
    if (!ironFound) {
      soundEngine.playError(audioMode);
      setFeedback('請先完成「步驟一」：測試並找出能被磁鐵吸引的含鐵零件（鐵鑰匙），再推動雪橇！');
      return;
    }
    if (handPole === 'N') {
      soundEngine.playSparkle(audioMode);
      setSleighX(458);
      setSolved(true);
      setFeedback('✓ 同極相斥（N ↔ N）產生隔空推力！雪橇順著冰道精準滑入鎖孔，門鎖開啟！');
      onSolved();
    } else {
      soundEngine.playError(audioMode);
      setSleighX(152);
      setFeedback('✕ 異極相吸（S ↔ N）把雪橇往回吸過來了！試試看翻轉磁鐵改用 N 極面對雪橇！');
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl overflow-hidden border border-[#72EFDD]/35 bg-[#091326]">
        <svg viewBox="0 0 600 250" className="w-full h-auto block" role="img" aria-label="雪橇磁力冰道機關">
          <defs>
            <linearGradient id="iceTrack" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0E2A47" />
              <stop offset="50%" stopColor="#1D4E78" />
              <stop offset="100%" stopColor="#0C223B" />
            </linearGradient>
            <linearGradient id="brassRim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <radialGradient id="lockGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#72EFDD" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#72EFDD" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="6" y="6" width="588" height="238" rx="16" fill="#0B1528" stroke="url(#brassRim)" strokeWidth="2.5" />

          {/* 上方金屬測試槽 */}
          <text x="28" y="34" fill="#94A3B8" fontSize="11" fontWeight="bold">步驟一：磁性物質篩選台</text>
          {(
            [
              { id: 'gold', x: 110, label: '金幣', color: '#FBBF24' },
              { id: 'aluminum', x: 250, label: '鋁鈴鐺', color: '#CBD5E1' },
              { id: 'iron', x: 390, label: '鐵鑰匙', color: '#94A3B8' },
            ] as const
          ).map((obj) => {
            const active = testedItem === obj.id;
            const snapped = active && obj.id === 'iron';
            return (
              <g key={obj.id} transform={`translate(${obj.x}, ${snapped ? 52 : 66})`} className="transition-all duration-300">
                <rect
                  x="-42"
                  y="-18"
                  width="84"
                  height="34"
                  rx="10"
                  fill={snapped ? '#1B4332' : '#16213E'}
                  stroke={snapped ? '#72EFDD' : active ? '#EF4444' : '#334155'}
                  strokeWidth="2"
                />
                <circle cx="-22" cy="-1" r="7" fill={obj.color} />
                <text x="10" y="3" textAnchor="middle" fill="#FDF6E3" fontSize="12" fontWeight="bold">
                  {obj.label}
                </text>
              </g>
            );
          })}

          {/* 下方結霜磁力冰道 */}
          <text x="28" y="128" fill="#72EFDD" fontSize="11" fontWeight="bold">步驟二：隔空磁力推力冰道（雪橇尾端固定為紅色 N 極）</text>
          <rect x="30" y="142" width="540" height="72" rx="14" fill="url(#iceTrack)" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="2" />
          <line x1="45" y1="186" x2="555" y2="186" stroke="#BAE6FD" strokeOpacity="0.35" strokeWidth="3" strokeDasharray="10 6" />

          {/* 右側星光門鎖目標區 */}
          <g transform="translate(515, 178)">
            {solved && <circle cx="0" cy="0" r="42" fill="url(#lockGlow)" />}
            <rect x="-26" y="-26" width="52" height="52" rx="12" fill="#0F172A" stroke={solved ? '#72EFDD' : '#F4A261'} strokeWidth="2.5" />
            <text x="0" y="4" textAnchor="middle" fill={solved ? '#72EFDD' : '#F4A261'} fontSize="11" fontWeight="900">
              {solved ? '已解鎖' : '門鎖孔'}
            </text>
          </g>

          {/* 手持可翻轉條形磁鐵 */}
          <g transform="translate(54, 162)">
            <rect x="0" y="0" width="42" height="32" rx="4" fill={handPole === 'N' ? '#2563EB' : '#DC2626'} />
            <rect x="42" y="0" width="42" height="32" rx="4" fill={handPole === 'N' ? '#DC2626' : '#2563EB'} />
            <text x="21" y="21" textAnchor="middle" fill="#FFF" fontSize="13" fontWeight="900">
              {handPole === 'N' ? 'S' : 'N'}
            </text>
            <text x="63" y="21" textAnchor="middle" fill="#FFF" fontSize="13" fontWeight="900">
              {handPole}
            </text>
          </g>

          {/* 磁力線視覺回饋 */}
          <path
            d={handPole === 'N' ? 'M 145 166 Q 165 178 145 190 M 157 162 Q 179 178 157 194' : 'M 146 178 L 180 178'}
            fill="none"
            stroke={handPole === 'N' ? '#72EFDD' : '#F4A261'}
            strokeWidth="2.5"
            strokeDasharray="4 4"
          />

          {/* 冰道上的磁力小雪橇（尾端紅色 N 極） */}
          <g transform={`translate(${sleighX}, 160)`} style={{ transition: 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
            {/* 雪橇尾端 N 極磁塊 */}
            <rect x="0" y="6" width="24" height="24" rx="4" fill="#DC2626" stroke="#FEF3C7" strokeWidth="1.5" />
            <text x="12" y="22" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="900">N</text>
            {/* 雪橇車身與金色滑板 */}
            <rect x="24" y="2" width="52" height="28" rx="7" fill="#9B2226" stroke="url(#brassRim)" strokeWidth="2" />
            <path d="M 4 34 L 78 34 Q 88 34 90 26" fill="none" stroke="#FFD166" strokeWidth="3.5" strokeLinecap="round" />
            <text x="50" y="20" textAnchor="middle" fill="#FDF6E3" fontSize="11" fontWeight="bold">雪橇</text>
          </g>
        </svg>
      </div>

      {/* 互動控制列 */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'gold', label: '測金幣' },
            { id: 'aluminum', label: '測鋁鈴鐺' },
            { id: 'iron', label: '測鐵鑰匙' },
          ] as const
        ).map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => handleTestItem(b.id)}
            className={`h-10 px-3 rounded-xl border text-xs font-bold cursor-pointer transition ${
              testedItem === b.id
                ? 'bg-[#72EFDD]/20 border-[#72EFDD] text-[#72EFDD]'
                : 'bg-[#0F172A]/85 border-[#FDF6E3]/15 text-[#FDF6E3]/80 hover:border-[#F4A261]'
            }`}
          >
            {b.label}
          </button>
        ))}

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(audioMode);
            setHandPole((p) => (p === 'N' ? 'S' : 'N'));
          }}
          className="h-10 px-3.5 rounded-xl bg-[#16213E] border border-[#F4A261]/50 text-[#F4A261] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-[#F4A261]/15"
        >
          <RotateCw className="w-3.5 h-3.5" />
          翻轉手持磁極（目前：{handPole} 極朝右）
        </button>

        <button
          type="button"
          onClick={handlePush}
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#F4A261] to-[#E76F51] text-[#16213E] font-black text-xs flex items-center gap-1.5 cursor-pointer hover:brightness-110 ml-auto"
        >
          <Magnet className="w-4 h-4" />
          靠近雪橇施力！
        </button>
      </div>

      <div className={`rounded-xl p-3 text-xs flex items-center gap-2 border ${solved ? 'bg-[#1B4332]/70 border-[#72EFDD]' : 'bg-[#0F172A]/80 border-[#F4A261]/30'}`}>
        {solved ? <CheckCircle2 className="w-4 h-4 text-[#72EFDD] shrink-0" /> : <Sparkles className="w-4 h-4 text-[#F4A261] shrink-0" />}
        <span>{feedback}</span>
      </div>
    </div>
  );
}
