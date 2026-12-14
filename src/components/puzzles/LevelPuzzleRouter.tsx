import { useEffect } from 'react';
import { Lightbulb, CheckCircle2, X, Sparkles, ArrowRight } from 'lucide-react';
import { LevelDefinition, LEVELS } from '../../data/levels/levelsData';
import { useGameStore } from '../../store/gameStore';
import { ClueVideoPlayer } from '../media/ClueVideoPlayer';
import { MagnetPuzzleG3_1 } from './MagnetPuzzleG3_1';
import { AirDissolvePuzzleG3_2 } from './AirDissolvePuzzleG3_2';
import { PlantGrowthPuzzleG3_3 } from './PlantGrowthPuzzleG3_3';
import { WaterMovePuzzleG4_1 } from './WaterMovePuzzleG4_1';
import { CircuitPuzzleG4_2 } from './CircuitPuzzleG4_2';
import { MoonPhasePuzzleG4_3 } from './MoonPhasePuzzleG4_3';
import { AcidBasePuzzleG5_1 } from './AcidBasePuzzleG5_1';
import { CombustionRustPuzzleG5_2 } from './CombustionRustPuzzleG5_2';
import { PhotosynthesisPuzzleG5_3 } from './PhotosynthesisPuzzleG5_3';
import { HeatInsulationPuzzleG6_1 } from './HeatInsulationPuzzleG6_1';
import { ElectromagnetPuzzleG6_2 } from './ElectromagnetPuzzleG6_2';
import { SimpleMachinePuzzleG6_3 } from './SimpleMachinePuzzleG6_3';

interface LevelViewProps {
  level: LevelDefinition;
}

export function LevelPuzzleRouter({ level }: LevelViewProps) {
  const {
    completedLevels,
    hintTierByLevel,
    completeLevel,
    recordAttempt,
    unlockNextHint,
    setView,
  } = useGameStore();

  const isCompleted = completedLevels.includes(level.id);
  const hintTier = hintTierByLevel[level.id] ?? 0;
  const allDone = completedLevels.length === LEVELS.length;

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setView('explore');
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [setView]);

  const commonProps = {
    onSolved: () => completeLevel(level.id),
    onAttempt: () => recordAttempt(level.id),
  };

  const renderPuzzle = () => {
    switch (level.id) {
      case 'G3-1': return <MagnetPuzzleG3_1 {...commonProps} />;
      case 'G3-2': return <AirDissolvePuzzleG3_2 {...commonProps} />;
      case 'G3-3': return <PlantGrowthPuzzleG3_3 {...commonProps} />;
      case 'G4-1': return <WaterMovePuzzleG4_1 {...commonProps} />;
      case 'G4-2': return <CircuitPuzzleG4_2 {...commonProps} />;
      case 'G4-3': return <MoonPhasePuzzleG4_3 {...commonProps} />;
      case 'G5-1': return <AcidBasePuzzleG5_1 {...commonProps} />;
      case 'G5-2': return <CombustionRustPuzzleG5_2 {...commonProps} />;
      case 'G5-3': return <PhotosynthesisPuzzleG5_3 {...commonProps} />;
      case 'G6-1': return <HeatInsulationPuzzleG6_1 {...commonProps} />;
      case 'G6-2': return <ElectromagnetPuzzleG6_2 {...commonProps} />;
      case 'G6-3': return <SimpleMachinePuzzleG6_3 {...commonProps} />;
      default: return null;
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="game-panel-overlay w-full max-w-5xl max-h-[92vh] rounded-2xl flex flex-col overflow-hidden">
        {/* 極簡實驗台頂列 */}
        <div className="px-5 py-3.5 border-b border-[#F4A261]/25 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xl">{level.roomEmoji}</span>
            <div className="min-w-0">
              <h2 className="font-black text-base sm:text-lg text-[#FDF6E3] truncate">
                {level.roomTitle}
              </h2>
              <div className="text-[11px] text-[#72EFDD] truncate">
                {level.id}・{level.unitTitle}（{level.curriculumCodes.join(' / ')}）
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isCompleted && (
              <span className="px-2.5 py-1 rounded-full bg-[#72EFDD]/15 border border-[#72EFDD] text-[#72EFDD] text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                已修復
              </span>
            )}
            <button
              type="button"
              onClick={() => setView('explore')}
              title="返回場景 (Esc)"
              className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 flex items-center justify-center text-[#FDF6E3] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 雙欄緊湊商業級實驗工作台 */}
        <div className="p-4 sm:p-5 overflow-y-auto game-scroll grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* 左欄：線索微動畫＋三層提示錦囊 */}
          <div className="lg:col-span-5 space-y-4">
            <ClueVideoPlayer key={level.id} level={level} />

            <div className="rounded-2xl bg-[#0B1224]/80 border border-[#F4A261]/25 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#F4A261] flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4" />
                  提示錦囊（{hintTier}/3）
                </span>
                {hintTier < 3 && (
                  <button
                    type="button"
                    onClick={() => unlockNextHint(level.id)}
                    className="h-8 px-3 rounded-lg bg-[#F4A261]/15 hover:bg-[#F4A261]/25 border border-[#F4A261]/50 text-[#F4A261] text-[11px] font-bold cursor-pointer"
                  >
                    展開提示 {hintTier + 1}
                  </button>
                )}
              </div>
              {hintTier > 0 && (
                <div className="space-y-1.5">
                  {level.hints.slice(0, hintTier).map((h, i) => (
                    <div key={i} className="text-xs text-[#FDF6E3]/85 bg-white/5 rounded-lg p-2.5">
                      <span className="text-[#F4A261] font-bold mr-1">#{i + 1}</span>
                      {h}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 右欄：全 12 關專屬商業級互動 SVG 實驗機關＋科學解密卡 */}
          <div className="lg:col-span-7 space-y-4">
            {renderPuzzle()}

            {isCompleted && (
              <div className="rounded-2xl bg-[#1B4332]/65 border border-[#72EFDD] p-4 space-y-3">
                <div className="text-xs font-black text-[#72EFDD] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  星光能量環已點亮・科學原理筆記
                </div>
                <p className="text-xs text-[#FDF6E3]/90 leading-relaxed">
                  {level.debrief.principle}（{level.debrief.misconceptionCleared}）
                </p>
                <button
                  type="button"
                  onClick={() => setView(allDone ? 'finale' : 'explore')}
                  className="h-10 px-4 rounded-xl bg-[#72EFDD] text-[#16213E] font-black text-xs inline-flex items-center gap-1.5 cursor-pointer hover:brightness-110"
                >
                  {allDone ? '前往開啟終極禮盒！' : '返回工坊繼續探索'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
