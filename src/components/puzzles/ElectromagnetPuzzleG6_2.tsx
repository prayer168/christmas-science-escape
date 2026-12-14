import { useState } from 'react';
import { Zap, RotateCw, CheckCircle2, Sparkles } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { useGameStore } from '../../store/gameStore';

interface PuzzleProps {
  onSolved: () => void;
  onAttempt: () => void;
}

export function ElectromagnetPuzzleG6_2({ onSolved, onAttempt }: PuzzleProps) {
  const { audioMode } = useGameStore();
  const [coils, setCoils] = useState<20 | 60 | 120>(20);
  const [batteries, setBatteries] = useState<0 | 1 | 2>(1);
  const [reversed, setReversed] = useState(false); // 需先吊起，再反接電池反轉磁極推開鎖
  const [lifted, setLifted] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState(
    '步驟一：增加線圈數與串聯電池數增強磁力吊起 200kg 禮物箱；步驟二：反接電池反轉磁極推開安全閂！'
  );

  const magneticForce = coils * batteries; // 滿載 120 * 2 = 240 >= 200

  const handleOperate = () => {
    onAttempt();
    if (magneticForce < 200) {
      soundEngine.playError(audioMode);
      setLifted(false);
      setFeedback(`✕ 目前電磁力僅 ${magneticForce}（需要 ≥ 200）！試著增加線圈圈數並串聯更多電池！`);
      return;
    }
    if (!lifted) {
      setLifted(true);
      soundEngine.playSparkle(audioMode);
      setFeedback('✓ 重型禮物箱已穩穩吊起！現在點擊「反接電池正負極」讓指北針 180° 反轉並推開同極排斥安全閂！');
      return;
    }
    if (!reversed) {
      soundEngine.playError(audioMode);
      setFeedback('請先點擊「反接電池正負極」反轉電磁鐵的 N/S 磁極喔！');
      return;
    }
    setSolved(true);
    soundEngine.playSparkle(audioMode);
    setFeedback('✓ 電磁吊車完成吊掛並透過反接電池反轉磁極解開安全閂！');
    onSolved();
  };

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl overflow-hidden border border-[#72EFDD]/35 bg-[#091326]">
        <svg viewBox="0 0 600 230" className="w-full h-auto block" role="img" aria-label="聖誕禮物電磁吊車與指北針">
          <rect x="6" y="6" width="588" height="218" rx="16" fill="#0B1528" stroke="#72EFDD" strokeOpacity="0.4" strokeWidth="2.5" />

          {/* 上方吊臂與電磁鐵銅線圈 */}
          <line x1="250" y1="10" x2="250" y2="54" stroke="#94A3B8" strokeWidth="4" />
          <rect x="200" y="54" width="100" height="44" rx="8" fill="#475569" stroke="#CBD5E1" strokeWidth="2" />
          {/* 銅線圈匝數視覺化 */}
          {Array.from({ length: coils === 20 ? 4 : coils === 60 ? 8 : 12 }, (_, i) => (
            <line
              key={i}
              x1={210 + i * (coils === 20 ? 22 : coils === 60 ? 11 : 7.2)}
              y1="52"
              x2={210 + i * (coils === 20 ? 22 : coils === 60 ? 11 : 7.2)}
              y2="100"
              stroke="#F59E0B"
              strokeWidth="3"
            />
          ))}
          <text x="250" y="44" textAnchor="middle" fill="#72EFDD" fontSize="11" fontWeight="900">
            電磁鐵底部磁極：{reversed ? 'S 極（已反轉）' : 'N 極'}｜磁力 {magneticForce} / 200
          </text>

          {/* 超重禮物鐵箱（達標即向上吸起） */}
          <g transform={`translate(205, ${lifted ? 104 : 152})`} style={{ transition: 'transform 550ms ease-out' }}>
            <rect x="0" y="0" width="90" height="54" rx="8" fill="#9B2226" stroke="#F4A261" strokeWidth="2.5" />
            <line x1="45" y1="0" x2="45" y2="54" stroke="#F4A261" strokeWidth="5" />
            <text x="45" y="32" textAnchor="middle" fill="#FDF6E3" fontSize="11" fontWeight="900">200kg 鐵箱</text>
          </g>

          {/* 右側指北針（隨電池正負反接旋轉 180°） */}
          <g transform="translate(470, 118)">
            <circle cx="0" cy="0" r="56" fill="#0F172A" stroke="#F4A261" strokeWidth="3" />
            <g transform={`rotate(${reversed ? 180 : 0})`} style={{ transition: 'transform 500ms ease-in-out' }}>
              <polygon points="0,-42 10,0 -10,0" fill="#EF4444" />
              <polygon points="0,42 10,0 -10,0" fill="#CBD5E1" />
            </g>
            <text x="0" y="76" textAnchor="middle" fill="#72EFDD" fontSize="11" fontWeight="bold">
              指北針：{reversed ? '180° 反轉 ✓' : '正向偏轉'}
            </text>
          </g>

          {/* 左側電池盒狀態 */}
          <g transform="translate(36, 68)">
            <rect x="0" y="0" width="112" height="92" rx="12" fill="#0F172A" stroke="#F4A261" strokeWidth="2" />
            <text x="56" y="24" textAnchor="middle" fill="#F4A261" fontSize="11" fontWeight="900">串聯電池：{batteries} 顆</text>
            <text x="56" y="54" textAnchor="middle" fill="#FDF6E3" fontSize="13" fontWeight="900">
              {reversed ? '−  [ 電池 ]  +' : '+  [ 電池 ]  −'}
            </text>
            <text x="56" y="78" textAnchor="middle" fill="#72EFDD" fontSize="10">
              {reversed ? '電流方向已反轉' : '標準電流方向'}
            </text>
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(audioMode);
            setCoils((c) => (c === 20 ? 60 : c === 60 ? 120 : 20));
          }}
          className="h-10 px-3.5 rounded-xl bg-[#0F172A]/85 border border-[#F4A261]/50 text-xs font-bold text-[#F4A261] cursor-pointer"
        >
          線圈圈數：{coils} 圈
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(audioMode);
            setBatteries((b) => (b === 0 ? 1 : b === 1 ? 2 : 0));
          }}
          className="h-10 px-3.5 rounded-xl bg-[#0F172A]/85 border border-[#72EFDD]/50 text-xs font-bold text-[#72EFDD] cursor-pointer"
        >
          串聯電池：{batteries} 顆
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(audioMode);
            setReversed((r) => !r);
          }}
          className={`h-10 px-3.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            reversed ? 'bg-[#72EFDD]/20 border-[#72EFDD] text-[#72EFDD]' : 'bg-[#0F172A]/85 border-white/20 text-[#FDF6E3]'
          }`}
        >
          <RotateCw className="w-3.5 h-3.5" />
          反接電池正負極
        </button>

        <button
          type="button"
          onClick={handleOperate}
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#F4A261] to-[#E76F51] text-[#16213E] font-black text-xs flex items-center gap-1.5 cursor-pointer ml-auto"
        >
          <Zap className="w-4 h-4" />
          {lifted ? '反極推開安全閂' : '通電吊起重箱'}
        </button>
      </div>

      <div className={`rounded-xl p-3 text-xs flex items-center gap-2 border ${solved ? 'bg-[#1B4332]/70 border-[#72EFDD]' : 'bg-[#0F172A]/80 border-[#F4A261]/30'}`}>
        {solved ? <CheckCircle2 className="w-4 h-4 text-[#72EFDD] shrink-0" /> : <Sparkles className="w-4 h-4 text-[#F4A261] shrink-0" />}
        <span>{feedback}</span>
      </div>
    </div>
  );
}
