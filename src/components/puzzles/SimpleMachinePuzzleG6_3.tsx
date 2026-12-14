import { useState } from 'react';
import { Settings, CheckCircle2, Sparkles } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { useGameStore } from '../../store/gameStore';

interface PuzzleProps {
  onSolved: () => void;
  onAttempt: () => void;
}

export function SimpleMachinePuzzleG6_3({ onSolved, onAttempt }: PuzzleProps) {
  const { audioMode } = useGameStore();
  const [fulcrumPos, setFulcrumPos] = useState(4);
  const [pulley, setPulley] = useState<'none' | 'fixed' | 'movable'>('none');
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState(
    '禮物巨石重 160 kg，小精靈最大力氣僅 30 kg！移動槓桿支點並搭配「動滑輪」，將所需施力降到 30 kg 以下！'
  );

  // 160 kg 巨石：單靠支點 1 (1:5) 仍需 32 kg > 30 kg，必須併用省力槓桿＋動滑輪（×0.5）！
  const loadArm = fulcrumPos;
  const effortArm = 6 - fulcrumPos;
  const pulleyFactor = pulley === 'movable' ? 0.5 : 1;
  const requiredEffort = Math.round(160 * (loadArm / effortArm) * pulleyFactor);
  const canLift = requiredEffort <= 30;

  const fulcrumX = 120 + fulcrumPos * 62;

  const handleLift = () => {
    onAttempt();
    if (canLift) {
      setSolved(true);
      soundEngine.playSparkle(audioMode);
      setFeedback(
        `✓ 成功升起 160 kg 巨石！省力槓桿（施力臂＞抗力臂）＋動滑輪（省一半力、拉兩倍繩長），所需施力僅 ${requiredEffort} kg！`
      );
      onSolved();
    } else {
      soundEngine.playError(audioMode);
      setFeedback(
        `✕ 所需施力達 ${requiredEffort} kg（超過精靈上限 30 kg）！把支點移近重物並搭配「動滑輪」雙重省力！`
      );
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl overflow-hidden border border-[#F4A261]/40 bg-[#091326]">
        <svg viewBox="0 0 600 245" className="w-full h-auto block" role="img" aria-label="槓桿等距刻度與定動滑輪重物升降台">
          <rect x="6" y="6" width="588" height="233" rx="16" fill="#0B1528" stroke="#F4A261" strokeOpacity="0.45" strokeWidth="2.5" />

          {/* 上方滑輪與拉繩實體視覺化 */}
          {pulley === 'fixed' && (
            <g>
              <line x1="135" y1="12" x2="135" y2="48" stroke="#94A3B8" strokeWidth="3" />
              <circle cx="135" cy="56" r="14" fill="#334155" stroke="#F4A261" strokeWidth="3" />
              <line x1="122" y1="56" x2="122" y2="112" stroke="#CBD5E1" strokeWidth="2.5" />
              <line x1="148" y1="56" x2="178" y2="105" stroke="#CBD5E1" strokeWidth="2.5" strokeDasharray="4 3" />
              <text x="160" y="42" fill="#F4A261" fontSize="10" fontWeight="bold">定滑輪（改方向、不省力）</text>
            </g>
          )}
          {pulley === 'movable' && (
            <g>
              <line x1="122" y1="12" x2="122" y2="76" stroke="#72EFDD" strokeWidth="2.5" />
              <line x1="148" y1="12" x2="148" y2="76" stroke="#72EFDD" strokeWidth="2.5" />
              <circle cx="135" cy="76" r="15" fill="#16213E" stroke="#72EFDD" strokeWidth="3" />
              <line x1="135" y1="91" x2="135" y2="114" stroke="#F4A261" strokeWidth="3" />
              <text x="160" y="42" fill="#72EFDD" fontSize="10" fontWeight="bold">動滑輪（兩條繩分擔・省半力、繩長×2）</text>
            </g>
          )}

          {/* 槓桿橫樑＋等距刻度 1..5 */}
          <g
            transform={`rotate(${solved ? 10 : -7} ${fulcrumX} 166)`}
            style={{ transition: 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          >
            <rect x="95" y="158" width="410" height="14" rx="7" fill="#D97706" stroke="#FEF3C7" strokeWidth="2" />
            {[1, 2, 3, 4, 5].map((tick) => (
              <g key={tick}>
                <line x1={120 + tick * 62} y1="158" x2={120 + tick * 62} y2="172" stroke="#451A03" strokeWidth="2" />
                <text x={120 + tick * 62} y="153" textAnchor="middle" fill="#FEF3C7" fontSize="9" fontWeight="bold">
                  {tick}
                </text>
              </g>
            ))}
            <rect x="102" y="106" width="66" height="52" rx="10" fill="#9B2226" stroke="#F4A261" strokeWidth="2" />
            <text x="135" y="136" textAnchor="middle" fill="#FDF6E3" fontSize="11" fontWeight="900">160 kg</text>
            <circle cx="482" cy="148" r="14" fill="#72EFDD" />
            <text x="482" y="152" textAnchor="middle" fill="#16213E" fontSize="10" fontWeight="900">施力</text>
          </g>

          {/* 可滑動黃銅支點三角形 */}
          <polygon
            points={`${fulcrumX},168 ${fulcrumX - 20},210 ${fulcrumX + 20},210`}
            fill="#F4A261"
            stroke="#FEF3C7"
            strokeWidth="2"
          />
          <text x={fulcrumX} y="227" textAnchor="middle" fill="#F4A261" fontSize="11" fontWeight="bold">
            支點（抗力臂 {loadArm}：施力臂 {effortArm}）
          </text>

          {/* 右上省力儀表 */}
          <g transform="translate(412, 22)">
            <rect x="0" y="0" width="162" height="56" rx="12" fill="#0F172A" stroke={canLift ? '#72EFDD' : '#EF4444'} strokeWidth="2" />
            <text x="81" y="22" textAnchor="middle" fill="#94A3B8" fontSize="10" fontWeight="bold">所需施力（上限 30 kg）</text>
            <text x="81" y="45" textAnchor="middle" fill={canLift ? '#72EFDD' : '#F4A261'} fontSize="18" fontWeight="900">
              {requiredEffort} kg {canLift ? '✓' : ''}
            </text>
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex-1 min-w-[200px] flex items-center gap-2 bg-[#0F172A]/85 border border-[#F4A261]/35 rounded-xl px-3.5 h-10 text-xs">
          <span className="shrink-0 font-bold text-[#F4A261]">支點刻度 {fulcrumPos}</span>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={fulcrumPos}
            onChange={(e) => {
              soundEngine.playClick(audioMode);
              setFulcrumPos(Number(e.target.value));
            }}
            className="w-full accent-[#F4A261] cursor-pointer"
          />
        </label>

        <div className="flex gap-1.5">
          {([['none', '無滑輪'], ['fixed', '定滑輪'], ['movable', '動滑輪']] as const).map(([v, l]) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                soundEngine.playClick(audioMode);
                setPulley(v);
              }}
              className={`h-10 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                pulley === v ? 'bg-[#72EFDD]/20 border-[#72EFDD] text-[#72EFDD]' : 'bg-[#0F172A]/85 border-white/15 text-[#FDF6E3]'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleLift}
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#72EFDD] to-[#F4A261] text-[#16213E] font-black text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Settings className="w-4 h-4" />
          啟動升降台！
        </button>
      </div>

      <div className={`rounded-xl p-3 text-xs flex items-center gap-2 border ${solved ? 'bg-[#1B4332]/70 border-[#72EFDD]' : 'bg-[#0F172A]/80 border-[#F4A261]/30'}`}>
        {solved ? <CheckCircle2 className="w-4 h-4 text-[#72EFDD] shrink-0" /> : <Sparkles className="w-4 h-4 text-[#F4A261] shrink-0" />}
        <span>{feedback}</span>
      </div>
    </div>
  );
}
