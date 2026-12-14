import { useState } from 'react';
import { Sun, Droplets, Wind, CheckCircle2, Sparkles } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { useGameStore } from '../../store/gameStore';

interface PuzzleProps {
  onSolved: () => void;
  onAttempt: () => void;
}

export function PhotosynthesisPuzzleG5_3({ onSolved, onAttempt }: PuzzleProps) {
  const { audioMode } = useGameStore();
  const [lightOn, setLightOn] = useState(false);
  const [waterOn, setWaterOn] = useState(false);
  const [co2On, setCo2On] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState(
    '生態艙氧氣不足！同步提供葉綠體進行「光合作用」所需的三項要素，讓氧氣計量表衝上綠區！'
  );

  const oxygenPct = (lightOn ? 32 : 0) + (waterOn ? 32 : 0) + (co2On ? 36 : 0);

  const toggleAndCheck = (nextL: boolean, nextW: boolean, nextC: boolean) => {
    soundEngine.playClick(audioMode);
    onAttempt();
    setLightOn(nextL);
    setWaterOn(nextW);
    setCo2On(nextC);
    if (nextL && nextW && nextC) {
      setSolved(true);
      soundEngine.playSparkle(audioMode);
      setFeedback('✓ 光＋水＋二氧化碳三要素齊全！葉綠體全力製造養分並釋出大量氧氣（O₂），氣密門開啟！');
      onSolved();
    } else {
      const missing = [
        !nextL ? '光能' : null,
        !nextW ? '水分' : null,
        !nextC ? '二氧化碳(CO₂)' : null,
      ].filter(Boolean);
      setFeedback(`光合作用尚未達標，還缺少：${missing.join('、')}！`);
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl overflow-hidden border border-[#72EFDD]/35 bg-[#081322]">
        <svg viewBox="0 0 600 225" className="w-full h-auto block" role="img" aria-label="北極光植物光合作用生態艙">
          <defs>
            <linearGradient id="sunBeam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FDE047" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="588" height="213" rx="16" fill="#0A1426" stroke="#72EFDD" strokeOpacity="0.4" strokeWidth="2.5" />

          {/* 生長燈光束 */}
          {lightOn && <polygon points="180,26 360,26 420,196 120,196" fill="url(#sunBeam)" />}
          <rect x="210" y="16" width="120" height="14" rx="7" fill={lightOn ? '#FEF08A' : '#334155'} />

          {/* 生態艙玻璃拱罩 */}
          <path d="M 140 202 L 140 90 A 130 75 0 0 1 400 90 L 400 202 Z" fill="rgba(16,185,129,0.08)" stroke="#6EE7B7" strokeOpacity="0.55" strokeWidth="2.5" />

          {/* 綠色植物與維管束運水光點 */}
          <path d="M 270 198 L 270 112" stroke={waterOn ? '#38BDF8' : '#166534'} strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="230" cy="136" rx="34" ry="16" transform="rotate(-20 230 136)" fill={solved ? '#22C55E' : '#15803D'} />
          <ellipse cx="310" cy="132" rx="34" ry="16" transform="rotate(20 310 132)" fill={solved ? '#4ADE80' : '#166534'} />
          <ellipse cx="270" cy="100" rx="28" ry="18" fill={solved ? '#4ADE80' : '#15803D'} />

          {/* 釋出的閃亮 O₂ 泡泡 */}
          {solved && (
            <>
              <circle cx="235" cy="118" r="6" fill="#72EFDD" className="animate-bubble" />
              <circle cx="298" cy="110" r="5" fill="#72EFDD" className="animate-bubble" style={{ animationDelay: '0.7s' }} />
              <circle cx="270" cy="92" r="7" fill="#A7F3D0" className="animate-bubble" style={{ animationDelay: '1.3s' }} />
              <text x="270" y="64" textAnchor="middle" fill="#72EFDD" fontSize="13" fontWeight="900">釋出氧氣 O₂ ↑</text>
            </>
          )}

          {/* 右側氧氣壓力表 */}
          <g transform="translate(454, 34)">
            <rect x="0" y="0" width="112" height="156" rx="14" fill="#0F172A" stroke="#F4A261" strokeWidth="2" />
            <text x="56" y="24" textAnchor="middle" fill="#72EFDD" fontSize="11" fontWeight="900">O₂ 氧氣表</text>
            <rect x="38" y="38" width="36" height="92" rx="8" fill="#1E293B" />
            <rect
              x="42"
              y={126 - (oxygenPct / 100) * 84}
              width="28"
              height={(oxygenPct / 100) * 84}
              rx="6"
              fill={oxygenPct === 100 ? '#4ADE80' : '#F4A261'}
              style={{ transition: 'all 400ms ease' }}
            />
            <text x="56" y="148" textAnchor="middle" fill="#FDF6E3" fontSize="12" fontWeight="900">{oxygenPct}%</text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => toggleAndCheck(!lightOn, waterOn, co2On)}
          className={`h-11 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
            lightOn ? 'bg-[#FEF08A]/20 border-[#FEF08A] text-[#FEF08A]' : 'bg-[#0F172A]/85 border-white/15 text-[#FDF6E3]/80'
          }`}
        >
          <Sun className="w-4 h-4" />
          植物生長燈 {lightOn ? 'ON' : 'OFF'}
        </button>

        <button
          type="button"
          onClick={() => toggleAndCheck(lightOn, !waterOn, co2On)}
          className={`h-11 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
            waterOn ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#38BDF8]' : 'bg-[#0F172A]/85 border-white/15 text-[#FDF6E3]/80'
          }`}
        >
          <Droplets className="w-4 h-4" />
          根部補水 {waterOn ? 'ON' : 'OFF'}
        </button>

        <button
          type="button"
          onClick={() => toggleAndCheck(lightOn, waterOn, !co2On)}
          className={`h-11 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
            co2On ? 'bg-[#72EFDD]/20 border-[#72EFDD] text-[#72EFDD]' : 'bg-[#0F172A]/85 border-white/15 text-[#FDF6E3]/80'
          }`}
        >
          <Wind className="w-4 h-4" />
          注入 CO₂ {co2On ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className={`rounded-xl p-3 text-xs flex items-center gap-2 border ${solved ? 'bg-[#1B4332]/70 border-[#72EFDD]' : 'bg-[#0F172A]/80 border-[#F4A261]/30'}`}>
        {solved ? <CheckCircle2 className="w-4 h-4 text-[#72EFDD] shrink-0" /> : <Sparkles className="w-4 h-4 text-[#F4A261] shrink-0" />}
        <span>{feedback}</span>
      </div>
    </div>
  );
}
