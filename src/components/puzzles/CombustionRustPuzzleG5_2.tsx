import { useState } from 'react';
import { Flame, ShieldCheck, CheckCircle2, Sparkles } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { useGameStore } from '../../store/gameStore';

interface PuzzleProps {
  onSolved: () => void;
  onAttempt: () => void;
}

export function CombustionRustPuzzleG5_2({ onSolved, onAttempt }: PuzzleProps) {
  const { audioMode } = useGameStore();
  const [fireOut, setFireOut] = useState(false);
  const [fireFlare, setFireFlare] = useState(false);
  const [bellProtected, setBellProtected] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState(
    '雙重任務：① 安全撲滅壁爐小油火（切記不可潑水！）② 為潮濕的鐵鈴鐺做好防鏽保護！'
  );

  const checkDone = (nextFireOut: boolean, nextBell: boolean) => {
    if (nextFireOut && nextBell) {
      setSolved(true);
      soundEngine.playSparkle(audioMode);
      setFeedback('✓ 雙重危機解除！CO₂ 比空氣重可隔絕氧氣滅火，擦乾塗油能隔絕水與氧防止鐵生鏽！');
      onSolved();
    }
  };

  const handleExtinguish = (method: 'water' | 'fan' | 'co2') => {
    onAttempt();
    if (method === 'co2') {
      setFireFlare(false);
      setFireOut(true);
      soundEngine.playSparkle(audioMode);
      setFeedback('✓ 小蘇打＋醋產生的二氧化碳（CO₂）沉降至火源隔絕氧氣，火苗安全熄滅！');
      checkDone(true, bellProtected);
    } else {
      setFireFlare(true);
      soundEngine.playError(audioMode);
      setFeedback(
        method === 'water'
          ? '⚠️ 危險！油比水輕，潑水會讓油火噴濺擴大！改用不助燃且比空氣重的氣體吧！'
          : '⚠️ 吹風反而送入更多氧氣讓火勢更旺！'
      );
    }
  };

  const handleRust = (method: 'wet' | 'oil') => {
    onAttempt();
    if (method === 'oil') {
      setBellProtected(true);
      soundEngine.playSparkle(audioMode);
      setFeedback('✓ 鐵鈴鐺擦乾並塗上保護油，成功隔絕水與空氣中的氧氣！');
      checkDone(fireOut, true);
    } else {
      soundEngine.playError(audioMode);
      setFeedback('✕ 把鐵件泡水或放濕毛巾上，同時接觸水與氧氣會迅速長出紅褐色鐵鏽！');
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl overflow-hidden border border-[#F4A261]/35 bg-[#091326]">
        <svg viewBox="0 0 600 220" className="w-full h-auto block" role="img" aria-label="壁爐滅火與防鏽金庫">
          <rect x="6" y="6" width="588" height="208" rx="16" fill="#0B1528" stroke="#F4A261" strokeOpacity="0.45" strokeWidth="2.5" />

          {/* 左半：聖誕壁爐油火 */}
          <g transform="translate(36, 26)">
            <rect x="0" y="0" width="248" height="168" rx="12" fill="#131C31" stroke="#475569" strokeWidth="2" />
            <text x="124" y="24" textAnchor="middle" fill="#F4A261" fontSize="12" fontWeight="900">① 壁爐油火危機</text>
            {/* 燃燒皿 */}
            <rect x="74" y="132" width="100" height="18" rx="5" fill="#475569" />
            {!fireOut ? (
              <g>
                <path
                  d={fireFlare ? 'M 86 132 Q 124 22 162 132 Z' : 'M 94 132 Q 124 58 154 132 Z'}
                  fill="#F97316"
                />
                <path
                  d={fireFlare ? 'M 102 132 Q 124 52 146 132 Z' : 'M 106 132 Q 124 82 142 132 Z'}
                  fill="#FEF08A"
                />
              </g>
            ) : (
              <g>
                <ellipse cx="124" cy="116" rx="58" ry="18" fill="#72EFDD" fillOpacity="0.25" />
                <text x="124" y="102" textAnchor="middle" fill="#72EFDD" fontSize="13" fontWeight="900">
                  CO₂ 隔氧滅火完成 ✓
                </text>
              </g>
            )}
          </g>

          {/* 右半：鐵製雪橇鈴鐺防鏽台 */}
          <g transform="translate(316, 26)">
            <rect x="0" y="0" width="248" height="168" rx="12" fill="#131C31" stroke="#475569" strokeWidth="2" />
            <text x="124" y="24" textAnchor="middle" fill="#72EFDD" fontSize="12" fontWeight="900">② 雪橇鐵鈴鐺防鏽</text>
            <circle
              cx="124"
              cy="96"
              r="38"
              fill={bellProtected ? '#FBBF24' : '#94A3B8'}
              stroke={bellProtected ? '#72EFDD' : '#B45309'}
              strokeWidth="3.5"
            />
            {!bellProtected && (
              <>
                <circle cx="110" cy="88" r="8" fill="#9A3412" opacity="0.7" />
                <circle cx="138" cy="108" r="6" fill="#9A3412" opacity="0.7" />
              </>
            )}
            <text x="124" y="154" textAnchor="middle" fill={bellProtected ? '#72EFDD' : '#F4A261'} fontSize="11" fontWeight="bold">
              {bellProtected ? '已擦乾塗油（隔絕水與氧）✓' : '潮濕鐵面正開始氧化生鏽！'}
            </text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="rounded-xl bg-[#0F172A]/85 border border-[#F4A261]/25 p-2.5 space-y-2">
          <div className="text-[11px] font-bold text-[#F4A261] flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" /> ① 撲滅油火操作
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button type="button" onClick={() => handleExtinguish('water')} className="h-9 rounded-lg bg-[#16213E] border border-white/15 text-[11px] font-bold cursor-pointer hover:border-[#EF4444]">潑冷水</button>
            <button type="button" onClick={() => handleExtinguish('fan')} className="h-9 rounded-lg bg-[#16213E] border border-white/15 text-[11px] font-bold cursor-pointer hover:border-[#EF4444]">吹風</button>
            <button type="button" onClick={() => handleExtinguish('co2')} className="h-9 rounded-lg bg-[#72EFDD]/20 border border-[#72EFDD] text-[#72EFDD] text-[11px] font-bold cursor-pointer">倒 CO₂</button>
          </div>
        </div>

        <div className="rounded-xl bg-[#0F172A]/85 border border-[#72EFDD]/25 p-2.5 space-y-2">
          <div className="text-[11px] font-bold text-[#72EFDD] flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> ② 鐵鈴鐺防鏽操作
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button type="button" onClick={() => handleRust('wet')} className="h-9 rounded-lg bg-[#16213E] border border-white/15 text-[11px] font-bold cursor-pointer">濕布包裹</button>
            <button type="button" onClick={() => handleRust('oil')} className="h-9 rounded-lg bg-[#F4A261]/20 border border-[#F4A261] text-[#F4A261] text-[11px] font-bold cursor-pointer">擦乾＋塗保護油</button>
          </div>
        </div>
      </div>

      <div className={`rounded-xl p-3 text-xs flex items-center gap-2 border ${solved ? 'bg-[#1B4332]/70 border-[#72EFDD]' : 'bg-[#0F172A]/80 border-[#F4A261]/30'}`}>
        {solved ? <CheckCircle2 className="w-4 h-4 text-[#72EFDD] shrink-0" /> : <Sparkles className="w-4 h-4 text-[#F4A261] shrink-0" />}
        <span>{feedback}</span>
      </div>
    </div>
  );
}
