import { useEffect, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Map,
  Volume2,
  VolumeX,
  Bell,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Compass,
  X,
  KeyRound,
  GraduationCap,
  Gift,
  RotateCcw,
} from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { LEVELS } from '../../data/levels/levelsData';
import { ROOMS, RoomId } from '../../data/worldMap';
import { soundEngine } from '../../audio/soundEngine';

interface GameHUDProps {
  subtitleText: string | null;
  onDismissSubtitle: () => void;
}

export function GameHUD({ subtitleText, onDismissSubtitle }: GameHUDProps) {
  const {
    view,
    currentRoom,
    completedLevels,
    audioMode,
    teacherMode,
    navigateRoom,
    setView,
    setAudioMode,
    toggleTeacherMode,
    resetProgress,
    exportProgressCode,
    importProgressCode,
  } = useGameStore();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showMapDrawer, setShowMapDrawer] = useState(false);
  const [inputCode, setInputCode] = useState('');
  const [codeMsg, setCodeMsg] = useState<string | null>(null);

  const room = ROOMS[currentRoom];
  const progressCount = completedLevels.length;
  const nextUnsolved = LEVELS.find((l) => !completedLevels.includes(l.id));

  // 同步全螢幕狀態
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // 鍵盤探索控制（WASD / 方向鍵前進後退左右、F 全螢幕、M 地圖）
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        setShowMapDrawer((s) => !s);
        return;
      }
      if (view !== 'explore' || showMapDrawer) return;
      if ((e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') && room.nav.forward) {
        soundEngine.playStep(audioMode);
        navigateRoom(room.nav.forward.target);
      } else if ((e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') && room.nav.backward) {
        soundEngine.playStep(audioMode);
        navigateRoom(room.nav.backward.target);
      } else if ((e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') && room.nav.left) {
        soundEngine.playStep(audioMode);
        navigateRoom(room.nav.left.target);
      } else if ((e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') && room.nav.right) {
        soundEngine.playStep(audioMode);
        navigateRoom(room.nav.right.target);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, room, showMapDrawer, audioMode, navigateRoom]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // 部分嵌入式環境不支援全螢幕 API 時靜默忽略
    }
  };

  const cycleAudio = () => {
    const next = audioMode === 'full' ? 'sfx' : audioMode === 'sfx' ? 'mute' : 'full';
    setAudioMode(next);
    soundEngine.syncBgm(next);
  };

  const handleMove = (target: RoomId) => {
    soundEngine.playStep(audioMode);
    onDismissSubtitle();
    navigateRoom(target);
  };

  const questLine =
    progressCount === 12
      ? '返回中央大廳，開啟神祕聖誕禮盒'
      : nextUnsolved
      ? `調查：${nextUnsolved.roomTitle}（${nextUnsolved.id}）`
      : '探索工坊尋找線索';

  return (
    <>
      {/* 左上角：專業遊戲任務追蹤條（Quest Tracker，無多餘 Logo 或按鈕） */}
      <div className="fixed top-4 left-4 z-30 pointer-events-none max-w-xs">
        <div className="pointer-events-auto game-hud-glass rounded-xl px-3.5 py-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rotate-45 bg-[#F4A261] shadow-[0_0_8px_#F4A261]" />
              <span className="text-xs font-black tracking-wide text-[#FDF6E3]">
                {view === 'finale' ? '星光科技聖誕水晶球' : room.title}
              </span>
            </div>
            <span className="text-[11px] font-mono font-bold text-[#72EFDD]">
              {progressCount}/12
            </span>
          </div>

          {/* 極簡任務目標提示 */}
          {view !== 'finale' && (
            <div className="text-[11px] text-[#FDF6E3]/80 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#72EFDD] shrink-0" />
              <span className="truncate">{questLine}</span>
            </div>
          )}

          {/* 12 格星光能量細條 */}
          <div className="grid grid-cols-12 gap-0.5 pt-0.5">
            {LEVELS.map((l) => {
              const done = completedLevels.includes(l.id);
              return (
                <div
                  key={l.id}
                  className={`h-1 rounded-full transition-all ${
                    done ? 'bg-[#72EFDD] shadow-[0_0_6px_#72EFDD]' : 'bg-[#FDF6E3]/15'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* 右上角：極簡圓形圖示控制群（僅保留全螢幕、地圖選單、音效） */}
      <div className="fixed top-4 right-4 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(audioMode);
            setShowMapDrawer(true);
          }}
          title="工坊地圖與系統選單 (M)"
          className="w-10 h-10 rounded-full game-hud-glass flex items-center justify-center text-[#FDF6E3] hover:border-[#72EFDD] hover:text-[#72EFDD] transition cursor-pointer"
        >
          <Map className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={cycleAudio}
          title="切換音訊模式"
          className="w-10 h-10 rounded-full game-hud-glass flex items-center justify-center text-[#FDF6E3] hover:border-[#F4A261] transition cursor-pointer"
        >
          {audioMode === 'full' && <Volume2 className="w-4 h-4 text-[#72EFDD]" />}
          {audioMode === 'sfx' && <Bell className="w-4 h-4 text-[#F4A261]" />}
          {audioMode === 'mute' && <VolumeX className="w-4 h-4 text-[#FDF6E3]/45" />}
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          title="全螢幕切換 (F)"
          className="w-10 h-10 rounded-full game-hud-glass flex items-center justify-center text-[#FDF6E3] hover:border-[#72EFDD] hover:text-[#72EFDD] transition cursor-pointer"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* 探索模式底部：極簡情境字幕 + 第一人稱前進／後退／左右移動羅盤 */}
      {view === 'explore' && (
        <div className="fixed bottom-5 inset-x-0 z-30 pointer-events-none flex flex-col items-center gap-3 px-4">
          {subtitleText && (
            <div
              onClick={onDismissSubtitle}
              className="pointer-events-auto max-w-xl game-hud-glass rounded-xl px-5 py-3 text-xs sm:text-sm text-[#FDF6E3]/95 text-center leading-relaxed cursor-pointer border-[#72EFDD]/45"
            >
              {subtitleText}
              <span className="block text-[10px] text-[#72EFDD]/80 mt-1">點擊關閉提示</span>
            </div>
          )}

          <div className="pointer-events-auto flex items-center gap-2">
            {room.nav.left && (
              <button
                type="button"
                onClick={() => handleMove(room.nav.left!.target)}
                title={`${room.nav.left.label} (A / ←)`}
                className="h-11 px-3.5 rounded-full game-hud-glass hover:border-[#72EFDD] text-xs font-bold text-[#FDF6E3] flex items-center gap-1.5 cursor-pointer transition hover:scale-105"
              >
                <ArrowLeft className="w-4 h-4 text-[#F4A261]" />
                <span className="hidden sm:inline">{room.nav.left.label.replace(/^左轉：/, '')}</span>
              </button>
            )}

            {room.nav.forward && (
              <button
                type="button"
                onClick={() => handleMove(room.nav.forward!.target)}
                title={`${room.nav.forward.label} (W / ↑)`}
                className="h-11 px-4 rounded-full game-hud-glass border-[#72EFDD]/60 hover:bg-[#72EFDD]/20 text-xs font-bold text-[#FDF6E3] flex items-center gap-1.5 cursor-pointer transition hover:scale-105"
              >
                <ArrowUp className="w-4 h-4 text-[#72EFDD]" />
                <span>{room.nav.forward.label.replace(/^前進：/, '')}</span>
              </button>
            )}

            {room.nav.backward && (
              <button
                type="button"
                onClick={() => handleMove(room.nav.backward!.target)}
                title={`${room.nav.backward.label} (S / ↓)`}
                className="h-11 px-3.5 rounded-full game-hud-glass hover:border-[#F4A261] text-xs font-bold text-[#FDF6E3] flex items-center gap-1.5 cursor-pointer transition hover:scale-105"
              >
                <ArrowDown className="w-4 h-4 text-[#F4A261]" />
                <span className="hidden sm:inline">{room.nav.backward.label.replace(/^後退：/, '')}</span>
              </button>
            )}

            {room.nav.right && (
              <button
                type="button"
                onClick={() => handleMove(room.nav.right!.target)}
                title={`${room.nav.right.label} (D / →)`}
                className="h-11 px-3.5 rounded-full game-hud-glass hover:border-[#72EFDD] text-xs font-bold text-[#FDF6E3] flex items-center gap-1.5 cursor-pointer transition hover:scale-105"
              >
                <span className="hidden sm:inline">{room.nav.right.label.replace(/^右轉：/, '')}</span>
                <ArrowRight className="w-4 h-4 text-[#F4A261]" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* 地圖與系統抽屜（所有非核心功能收納於此，主畫面保持極致純淨） */}
      {showMapDrawer && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-sm h-full game-panel-overlay p-5 flex flex-col justify-between overflow-y-auto game-scroll">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#F4A261]/25 pb-3">
                <span className="font-black text-base text-[#FDF6E3] flex items-center gap-2">
                  <Map className="w-4 h-4 text-[#72EFDD]" />
                  工坊地圖與系統
                </span>
                <button
                  type="button"
                  onClick={() => setShowMapDrawer(false)}
                  className="p-2 rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 快速傳送房間 */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-[#F4A261] uppercase tracking-wider">快速移動</div>
                {(Object.keys(ROOMS) as RoomId[]).map((rid) => (
                  <button
                    key={rid}
                    type="button"
                    onClick={() => {
                      handleMove(rid);
                      setShowMapDrawer(false);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-xs font-bold transition cursor-pointer ${
                      currentRoom === rid && view === 'explore'
                        ? 'bg-[#72EFDD]/20 border-[#72EFDD] text-[#72EFDD]'
                        : 'bg-[#0F172A]/70 border-[#FDF6E3]/15 text-[#FDF6E3]/85 hover:border-[#F4A261]'
                    }`}
                  >
                    {ROOMS[rid].title}
                  </button>
                ))}
              </div>

              {/* 教師模式與 3D 水晶球直達 */}
              <div className="space-y-2 pt-2 border-t border-[#FDF6E3]/10">
                <button
                  type="button"
                  onClick={toggleTeacherMode}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer ${
                    teacherMode
                      ? 'bg-[#72EFDD]/20 border-[#72EFDD] text-[#72EFDD]'
                      : 'bg-[#0F172A]/70 border-[#FDF6E3]/15 text-[#FDF6E3]/80'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" />
                    教師檢視模式
                  </span>
                  <span>{teacherMode ? '開啟' : '關閉'}</span>
                </button>

                {(teacherMode || progressCount === 12) && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowMapDrawer(false);
                      setView('finale');
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#72EFDD] to-[#F4A261] text-[#16213E] font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Gift className="w-4 h-4" />
                    進入 3D 科技聖誕水晶球
                  </button>
                )}
              </div>

              {/* 6 碼跨節續關碼 */}
              <div className="space-y-2 pt-2 border-t border-[#FDF6E3]/10">
                <div className="text-[11px] font-bold text-[#F4A261] flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" />
                  續關代碼：{exportProgressCode()}
                </div>
                <div className="flex gap-2">
                  <input
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                    placeholder="輸入 6 碼還原"
                    maxLength={6}
                    className="flex-1 h-9 px-3 rounded-lg bg-[#0F172A] border border-[#FDF6E3]/20 font-mono text-xs uppercase text-[#FDF6E3]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const ok = importProgressCode(inputCode);
                      setCodeMsg(ok ? '已還原' : '代碼無效');
                      if (ok) setShowMapDrawer(false);
                    }}
                    className="h-9 px-3 rounded-lg bg-[#F4A261] text-[#16213E] text-xs font-bold cursor-pointer"
                  >
                    載入
                  </button>
                </div>
                {codeMsg && <div className="text-[11px] text-[#72EFDD]">{codeMsg}</div>}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                resetProgress();
                setShowMapDrawer(false);
              }}
              className="mt-4 w-full py-2.5 rounded-xl bg-[#9B2226]/30 hover:bg-[#9B2226]/55 border border-[#9B2226] text-xs font-bold text-[#FDF6E3] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重設所有進度
            </button>
          </div>
        </div>
      )}
    </>
  );
}
