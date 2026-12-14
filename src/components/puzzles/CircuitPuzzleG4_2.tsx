import { useState } from 'react';
import { Zap, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { useGameStore } from '../../store/gameStore';

type WiringMode = 'single' | 'short' | 'series' | 'parallel';

interface CircuitPuzzleProps {
  onSolved: () => void;
  onAttempt: () => void;
}

export function CircuitPuzzleG4_2({ onSolved, onAttempt }: CircuitPuzzleProps) {
  const { audioMode } = useGameStore();
  const [mode, setMode] = useState<WiringMode>('single');
  const [bulb1Removed, setBulb1Removed] = useState(false);
  const [feedback, setFeedback] = useState<string>(
    '觀察導線如何連接燈泡的「金屬螺紋側」與「底部灰色接點」，再按「拔除燈泡 1 並驗收」！'
  );
  const [solved, setSolved] = useState(false);

  const bulb1Lit = !bulb1Removed && (mode === 'series' || mode === 'parallel');
  const bulb2Lit = mode === 'parallel' || (mode === 'series' && !bulb1Removed);
  const isShort = mode === 'short';

  const handleSelectMode = (next: WiringMode) => {
    setBulb1Removed(false);
    setMode(next);
    if (next === 'short') {
      soundEngine.playError(audioMode);
      onAttempt();
      setFeedback('⚠️ 短路警報！正負極直接短接會導致電池急速發熱，電流不經燈泡。');
    } else {
      soundEngine.playClick(audioMode);
      setFeedback(
        next === 'parallel'
          ? '已接妥並聯獨立支路（皆連至螺紋側與底點），請按下方按鈕測試拔除燈泡 1。'
          : next === 'series'
          ? '已建立串聯單一迴路，請測試拔除燈泡 1 觀察結果。'
          : '單條導線僅接底部接點，未形成封閉通路，電流無法流動。'
      );
    }
  };

  const handleVerify = () => {
    onAttempt();
    if (mode === 'parallel') {
      setBulb1Removed(true);
      setSolved(true);
      soundEngine.playSparkle(audioMode);
      setFeedback('✓ 驗證成功！並聯支路各自獨立，拔除燈泡 1 後燈泡 2 依然穩定發亮。');
      onSolved();
    } else if (mode === 'series') {
      setBulb1Removed(true);
      soundEngine.playError(audioMode);
      setFeedback('✕ 串聯迴路斷開，燈泡 2 也跟著熄滅了！');
    } else {
      soundEngine.playError(audioMode);
      setFeedback(isShort ? '⚠️ 請先排除短路危險！' : '✕ 尚未形成有效通路。');
    }
  };

  // 燈泡 1 中心 (265, 118)：金屬螺紋側 (253, 148) & (277, 148)，底部灰色接點 (265, 158)
  // 燈泡 2 中心 (435, 118)：金屬螺紋側 (423, 148) & (447, 148)，底部灰色接點 (435, 158)
  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl overflow-hidden border border-[#F4A261]/40 shadow-inner bg-[#0B1224]">
        <svg viewBox="0 0 600 260" className="w-full h-auto block" role="img" aria-label="精細聖誕樹配電箱（金屬螺紋側與底部灰色接點）">
          <defs>
            <linearGradient id="woodPanel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1D2B45" />
              <stop offset="50%" stopColor="#121D33" />
              <stop offset="100%" stopColor="#0C1426" />
            </linearGradient>
            <linearGradient id="brassFrame" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="45%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
            <linearGradient id="batteryBody" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={isShort ? '#7F1D1D' : '#1E3A5F'} />
              <stop offset="50%" stopColor={isShort ? '#DC2626' : '#2C5282'} />
              <stop offset="100%" stopColor={isShort ? '#450A0A' : '#152A45'} />
            </linearGradient>
            <radialGradient id="amberGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
              <stop offset="35%" stopColor="#FBBF24" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cyanGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ECFEFF" stopOpacity="1" />
              <stop offset="35%" stopColor="#72EFDD" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
            </radialGradient>
            <filter id="neonBlur" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect x="6" y="6" width="588" height="248" rx="18" fill="url(#woodPanel)" stroke="url(#brassFrame)" strokeWidth="3" />
          {[[24, 24], [576, 24], [24, 236], [576, 236]].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="6" fill="url(#brassFrame)" />
              <line x1={cx - 3} y1={cy - 3} x2={cx + 3} y2={cy + 3} stroke="#451A03" strokeWidth="1.2" />
            </g>
          ))}

          {/* 精密電池座 */}
          <g transform="translate(54, 82)">
            <rect x="-6" y="-8" width="62" height="106" rx="10" fill="#0A1120" stroke="#475569" strokeWidth="1.5" />
            <rect x="0" y="0" width="50" height="90" rx="8" fill="url(#batteryBody)" stroke="url(#brassFrame)" strokeWidth="2" />
            <rect x="14" y="-10" width="22" height="10" rx="3" fill="url(#brassFrame)" />
            <text x="25" y="28" textAnchor="middle" fill="#FEF3C7" fontSize="16" fontWeight="900">+</text>
            <text x="25" y="76" textAnchor="middle" fill="#CBD5E1" fontSize="18" fontWeight="900">−</text>
            {isShort && (
              <text x="25" y="52" textAnchor="middle" fill="#FEF08A" fontSize="11" fontWeight="900" filter="url(#neonBlur)">
                過熱!
              </text>
            )}
          </g>

          {/* 導線嚴格連接於「金屬螺紋側 (y=148)」與「底部灰色接點 (y=158)」，絕不接入玻璃頂端！ */}
          {mode === 'single' && (
            <path d="M 79 72 L 79 44 L 195 44 L 195 148 L 253 148" fill="none" stroke="#64748B" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="7 5" />
          )}

          {mode === 'short' && (
            <>
              <path d="M 79 72 L 79 40 L 162 40 L 162 212 L 79 212 L 79 172" fill="none" stroke="#EF4444" strokeWidth="6" filter="url(#neonBlur)" />
              <path d="M 79 72 L 79 40 L 162 40 L 162 212 L 79 212 L 79 172" fill="none" stroke="#FEF08A" strokeWidth="2" strokeDasharray="8 6" className="animate-current-flow" />
            </>
          )}

          {mode === 'series' && (
            <>
              {/* 正極 → 燈泡1螺紋側(253,148) ； 燈泡1底點(265,158) → 燈泡2螺紋側(423,148) ； 燈泡2底點(435,158) → 負極 */}
              <path
                d="M 79 72 L 79 44 L 195 44 L 195 148 L 253 148 M 265 158 L 265 182 L 360 182 L 360 148 L 423 148 M 435 158 L 435 212 L 79 212 L 79 172"
                fill="none"
                stroke={bulb1Lit && bulb2Lit ? '#F4A261' : '#475569'}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {bulb1Lit && bulb2Lit && (
                <path
                  d="M 79 72 L 79 44 L 195 44 L 195 148 L 253 148 M 265 158 L 265 182 L 360 182 L 360 148 L 423 148 M 435 158 L 435 212 L 79 212 L 79 172"
                  fill="none"
                  stroke="#FEF3C7"
                  strokeWidth="2"
                  strokeDasharray="6 8"
                  className="animate-current-flow"
                />
              )}
            </>
          )}

          {mode === 'parallel' && (
            <>
              {/* 支路 1：正極匯流排 → 燈泡1螺紋側(253,148) ； 燈泡1底點(265,158) → 負極匯流排 */}
              <path
                d="M 79 72 L 79 44 L 195 44 L 195 148 L 253 148 M 265 158 L 265 212 L 79 212 L 79 172"
                fill="none"
                stroke={bulb1Lit ? '#F4A261' : '#475569'}
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              {/* 支路 2：正極匯流排 → 燈泡2螺紋側(423,148) ； 燈泡2底點(435,158) → 負極匯流排 */}
              <path
                d="M 195 44 L 365 44 L 365 148 L 423 148 M 435 158 L 435 212 L 265 212"
                fill="none"
                stroke={bulb2Lit ? '#72EFDD' : '#475569'}
                strokeWidth="4.5"
                strokeLinejoin="round"
                filter={bulb2Lit ? 'url(#neonBlur)' : undefined}
              />
              {bulb2Lit && (
                <path
                  d="M 79 72 L 79 44 L 365 44 L 365 148 L 423 148 M 435 158 L 435 212 L 79 212 L 79 172"
                  fill="none"
                  stroke="#ECFEFF"
                  strokeWidth="2"
                  strokeDasharray="6 8"
                  className="animate-current-flow"
                />
              )}
            </>
          )}

          {/* 愛迪生玻璃燈泡 1（含金屬螺紋與底部灰色接點構造標示） */}
          <g transform="translate(265, 118)">
            {bulb1Lit && <circle cx="0" cy="0" r="52" fill="url(#amberGlow)" />}
            <circle
              cx="0"
              cy="0"
              r="26"
              fill={bulb1Removed ? 'transparent' : bulb1Lit ? '#FEF3C7' : '#1E293B'}
              fillOpacity={bulb1Lit ? 0.92 : 0.75}
              stroke={bulb1Removed ? '#64748B' : bulb1Lit ? '#FDE68A' : '#94A3B8'}
              strokeWidth="2.5"
              strokeDasharray={bulb1Removed ? '5 4' : undefined}
            />
            {!bulb1Removed && (
              <>
                <path d="M -6 18 L -6 2 Q -3 -5 0 2 Q 3 -5 6 2 L 6 18" fill="none" stroke={bulb1Lit ? '#F59E0B' : '#64748B'} strokeWidth="2" />
                {/* 金屬螺紋側 */}
                <rect x="-12" y="23" width="24" height="14" rx="2" fill="url(#brassFrame)" />
                <line x1="-12" y1="28" x2="12" y2="28" stroke="#451A03" strokeWidth="1.2" />
                <line x1="-12" y1="33" x2="12" y2="33" stroke="#451A03" strokeWidth="1.2" />
                {/* 底部灰色接點 */}
                <circle cx="0" cy="40" r="4.5" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="1" />
              </>
            )}
            <text x="0" y="-34" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="bold">
              {bulb1Removed ? '燈泡 1（已拔除）' : bulb1Lit ? '燈泡 1（通電）' : '燈泡 1（熄滅）'}
            </text>
          </g>

          {/* 愛迪生玻璃燈泡 2 */}
          <g transform="translate(435, 118)">
            {bulb2Lit && <circle cx="0" cy="0" r="52" fill="url(#cyanGlow)" />}
            <circle
              cx="0"
              cy="0"
              r="26"
              fill={bulb2Lit ? '#ECFEFF' : '#1E293B'}
              fillOpacity={bulb2Lit ? 0.92 : 0.75}
              stroke={bulb2Lit ? '#72EFDD' : '#94A3B8'}
              strokeWidth="2.5"
            />
            <path d="M -6 18 L -6 2 Q -3 -5 0 2 Q 3 -5 6 2 L 6 18" fill="none" stroke={bulb2Lit ? '#06B6D4' : '#64748B'} strokeWidth="2" />
            <rect x="-12" y="23" width="24" height="14" rx="2" fill="url(#brassFrame)" />
            <line x1="-12" y1="28" x2="12" y2="28" stroke="#451A03" strokeWidth="1.2" />
            <line x1="-12" y1="33" x2="12" y2="33" stroke="#451A03" strokeWidth="1.2" />
            <circle cx="0" cy="40" r="4.5" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="1" />
            <text x="0" y="-34" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="bold">
              {bulb2Lit ? '燈泡 2（通電）' : '燈泡 2（熄滅）'}
            </text>
          </g>

          <text x="560" y="232" textAnchor="end" fill="#94A3B8" fontSize="10">
            構造提示：導線接於「黃銅螺紋側」與「底部灰色接點」
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(
          [
            { id: 'single', label: '單線連接' },
            { id: 'short', label: '正負直連' },
            { id: 'series', label: '串聯迴路' },
            { id: 'parallel', label: '並聯支路' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelectMode(item.id)}
            className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
              mode === item.id
                ? 'bg-[#F4A261]/20 border-[#F4A261] text-[#FDF6E3]'
                : 'bg-[#0F172A]/80 border-[#FDF6E3]/15 text-[#FDF6E3]/75 hover:border-[#72EFDD]/60'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleVerify}
          className="min-h-[46px] px-5 rounded-xl bg-gradient-to-r from-[#F4A261] to-[#E76F51] text-[#16213E] font-black text-xs sm:text-sm flex items-center gap-2 cursor-pointer hover:brightness-110 shadow-lg"
        >
          <Zap className="w-4 h-4" />
          拔除燈泡 1 並驗收
        </button>

        <div
          className={`flex-1 min-w-[220px] rounded-xl px-3.5 py-2.5 text-xs flex items-center gap-2 border ${
            solved
              ? 'bg-[#1B4332]/70 border-[#72EFDD] text-[#FDF6E3]'
              : isShort
              ? 'bg-[#9B2226]/40 border-[#EF4444] text-[#FDF6E3]'
              : 'bg-[#0F172A]/75 border-[#F4A261]/25 text-[#FDF6E3]/85'
          }`}
        >
          {solved ? (
            <CheckCircle2 className="w-4 h-4 text-[#72EFDD] shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-[#F4A261] shrink-0" />
          )}
          <span>{feedback}</span>
        </div>
      </div>
    </div>
  );
}
