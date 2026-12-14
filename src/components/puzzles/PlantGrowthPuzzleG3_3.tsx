import { useState } from 'react';
import { Sprout, CheckCircle2, Sparkles } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { useGameStore } from '../../store/gameStore';

interface PuzzleProps {
  onSolved: () => void;
  onAttempt: () => void;
}

export function PlantGrowthPuzzleG3_3({ onSolved, onAttempt }: PuzzleProps) {
  const { audioMode } = useGameStore();
  const [water, setWater] = useState<'dry' | 'moist' | 'flooded'>('dry');
  const [air, setAir] = useState<'sealed' | 'open'>('sealed');
  const [temp, setTemp] = useState<'cold' | 'warm' | 'hot'>('cold');
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState(
    '設定魔法種子的發芽環境（水分、空氣、溫度），按下「啟動培育」喚醒嫩芽推開門鎖！'
  );

  const isIdeal = water === 'moist' && air === 'open' && temp === 'warm';

  const handleGrow = () => {
    onAttempt();
    if (water === 'dry') {
      soundEngine.playError(audioMode);
      setFeedback('✕ 棉花太乾燥了！種子沒有吸收到水分無法啟動發芽。');
    } else if (water === 'flooded') {
      soundEngine.playError(audioMode);
      setFeedback('✕ 種子整顆淹沒在水中會缺乏空氣（氧氣），容易泡爛喔！');
    } else if (air === 'sealed') {
      soundEngine.playError(audioMode);
      setFeedback('✕ 玻璃罩完全密封缺空氣，種子需要呼吸空氣才能發芽！');
    } else if (temp !== 'warm') {
      soundEngine.playError(audioMode);
      setFeedback(temp === 'cold' ? '✕ 0°C 太冰冷了，種子仍在休眠！' : '✕ 48°C 太燙了，會傷害種子胚芽！');
    } else {
      soundEngine.playSparkle(audioMode);
      setSolved(true);
      setFeedback('✓ 嫩芽破殼而出！種子發芽需要「適度水分、空氣、適宜溫度」，不一定需要土壤或強光！');
      onSolved();
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl overflow-hidden border border-[#72EFDD]/35 bg-[#091326]">
        <svg viewBox="0 0 600 235" className="w-full h-auto block" role="img" aria-label="聖誕溫室魔法種子艙">
          <defs>
            <linearGradient id="domeGlass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#72EFDD" stopOpacity="0.06" />
            </linearGradient>
            <radialGradient id="lampWarm" cx="50%" cy="0%" r="80%">
              <stop offset="0%" stopColor={temp === 'warm' ? '#FDE68A' : temp === 'hot' ? '#EF4444' : '#38BDF8'} stopOpacity="0.45" />
              <stop offset="100%" stopColor="#091326" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="6" y="6" width="588" height="223" rx="16" fill="#0B1528" stroke="#F4A261" strokeOpacity="0.45" strokeWidth="2.5" />
          <rect x="160" y="14" width="280" height="200" fill="url(#lampWarm)" />

          {/* 玻璃罩與上方透氣孔 */}
          <path d="M 190 198 L 190 95 A 110 75 0 0 1 410 95 L 410 198 Z" fill="url(#domeGlass)" stroke="#BAE6FD" strokeOpacity="0.65" strokeWidth="2.5" />
          {/* 透氣孔狀態 */}
          <rect x="276" y="18" width="48" height="10" rx="5" fill={air === 'open' ? '#72EFDD' : '#9B2226'} />
          <text x="300" y="42" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="bold">
            {air === 'open' ? '通風口：開啟（有空氣）' : '通風口：密封'}
          </text>

          {/* 培養皿與棉花／水位 */}
          <rect x="225" y="176" width="150" height="22" rx="8" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
          <rect
            x="235"
            y={water === 'flooded' ? 148 : 168}
            width="130"
            height={water === 'flooded' ? 32 : 12}
            rx="6"
            fill={water === 'dry' ? '#E2E8F0' : water === 'moist' ? '#7DD3FC' : '#0284C7'}
            fillOpacity={water === 'flooded' ? 0.72 : 0.9}
          />

          {/* 魔法種子與破殼嫩芽 */}
          <ellipse cx="300" cy="166" rx="14" ry="9" fill="#92400E" stroke="#FDE68A" strokeWidth="1.5" />
          {solved && (
            <g>
              <path d="M 300 158 Q 298 118 300 94" fill="none" stroke="#4ADE80" strokeWidth="5" strokeLinecap="round" />
              <path d="M 300 116 Q 272 98 266 112 Q 282 126 300 118 Z" fill="#22C55E" />
              <path d="M 300 108 Q 330 88 334 104 Q 318 118 300 110 Z" fill="#4ADE80" />
              <circle cx="300" cy="90" r="6" fill="#FFD166" />
            </g>
          )}

          {/* 葉脈知識卡側欄 */}
          <g transform="translate(26, 56)">
            <rect x="0" y="0" width="136" height="126" rx="12" fill="#0F172A" stroke="#1B4332" strokeWidth="2" />
            <text x="68" y="24" textAnchor="middle" fill="#72EFDD" fontSize="11" fontWeight="bold">溫室環境儀表</text>
            <text x="14" y="54" fill="#FDF6E3" fontSize="11">水分：{water === 'dry' ? '乾燥' : water === 'moist' ? '濕潤棉花' : '完全淹沒'}</text>
            <text x="14" y="80" fill="#FDF6E3" fontSize="11">空氣：{air === 'open' ? '流通透氣' : '真空密閉'}</text>
            <text x="14" y="106" fill="#FDF6E3" fontSize="11">溫度：{temp === 'cold' ? '0°C 冰凍' : temp === 'warm' ? '22°C 適溫' : '48°C 酷熱'}</text>
          </g>
        </svg>
      </div>

      {/* 三組環境變因開關 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="rounded-xl bg-[#0F172A]/85 border border-[#FDF6E3]/15 p-2 space-y-1.5">
          <div className="text-[11px] font-bold text-[#72EFDD]">水分狀態</div>
          <div className="grid grid-cols-3 gap-1">
            {([['dry', '乾'], ['moist', '濕潤'], ['flooded', '淹沒']] as const).map(([v, l]) => (
              <button
                key={v}
                type="button"
                onClick={() => { soundEngine.playClick(audioMode); setWater(v); }}
                className={`h-8 rounded-lg text-[11px] font-bold cursor-pointer ${water === v ? 'bg-[#F4A261] text-[#16213E]' : 'bg-[#16213E] text-[#FDF6E3]/80'}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-[#0F172A]/85 border border-[#FDF6E3]/15 p-2 space-y-1.5">
          <div className="text-[11px] font-bold text-[#72EFDD]">空氣流通</div>
          <div className="grid grid-cols-2 gap-1">
            {([['sealed', '密封'], ['open', '通風']] as const).map(([v, l]) => (
              <button
                key={v}
                type="button"
                onClick={() => { soundEngine.playClick(audioMode); setAir(v); }}
                className={`h-8 rounded-lg text-[11px] font-bold cursor-pointer ${air === v ? 'bg-[#F4A261] text-[#16213E]' : 'bg-[#16213E] text-[#FDF6E3]/80'}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-[#0F172A]/85 border border-[#FDF6E3]/15 p-2 space-y-1.5">
          <div className="text-[11px] font-bold text-[#72EFDD]">溫室溫度</div>
          <div className="grid grid-cols-3 gap-1">
            {([['cold', '0°C'], ['warm', '22°C'], ['hot', '48°C']] as const).map(([v, l]) => (
              <button
                key={v}
                type="button"
                onClick={() => { soundEngine.playClick(audioMode); setTemp(v); }}
                className={`h-8 rounded-lg text-[11px] font-bold cursor-pointer ${temp === v ? 'bg-[#F4A261] text-[#16213E]' : 'bg-[#16213E] text-[#FDF6E3]/80'}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleGrow}
          className={`h-10 px-5 rounded-xl font-black text-xs flex items-center gap-1.5 cursor-pointer transition ${
            isIdeal ? 'bg-gradient-to-r from-[#72EFDD] to-[#4ADE80] text-[#16213E]' : 'bg-gradient-to-r from-[#F4A261] to-[#E76F51] text-[#16213E]'
          }`}
        >
          <Sprout className="w-4 h-4" />
          啟動培育測試
        </button>
        <div className={`flex-1 min-w-[200px] rounded-xl p-2.5 text-xs flex items-center gap-2 border ${solved ? 'bg-[#1B4332]/70 border-[#72EFDD]' : 'bg-[#0F172A]/80 border-[#F4A261]/30'}`}>
          {solved ? <CheckCircle2 className="w-4 h-4 text-[#72EFDD] shrink-0" /> : <Sparkles className="w-4 h-4 text-[#F4A261] shrink-0" />}
          <span>{feedback}</span>
        </div>
      </div>
    </div>
  );
}
