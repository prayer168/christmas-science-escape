import { lazy, Suspense, useEffect, useState } from 'react';
import { Play, Sparkles, Film, SkipForward } from 'lucide-react';
import { LEVELS, MEDIA_BASE_URL } from '../data/levels/levelsData';
import { ROOMS, SceneHotspot } from '../data/worldMap';
import { useGameStore } from '../store/gameStore';
import { Workshop3DWorld } from '../world/Workshop3DWorld';
import { ParallaxWorkshopStage } from '../world/ParallaxWorkshopStage';
import { GameHUD } from '../components/hud/GameHUD';
import { LevelPuzzleRouter } from '../components/puzzles/LevelPuzzleRouter';
import { soundEngine } from '../audio/soundEngine';

const GiftBoxFinale = lazy(() => import('../finale/GiftBoxFinale'));

export function App() {
  const {
    view,
    currentRoom,
    activeLevelId,
    completedLevels,
    audioMode,
    teacherMode,
    setView,
    navigateRoom,
    openLevel,
    unlockAllForDemo,
  } = useGameStore();

  const [subtitleText, setSubtitleText] = useState<string | null>(null);
  const [playingIntroVideo, setPlayingIntroVideo] = useState(false);
  const activeLevel = LEVELS.find((l) => l.id === activeLevelId) ?? LEVELS[0];

  useEffect(() => {
    soundEngine.syncBgm(audioMode);
  }, [audioMode]);

  const handleStartGame = () => {
    soundEngine.playSparkle(audioMode);
    setView('explore');
    setSubtitleText('平安夜 23:40｜使用畫面方向鍵或鍵盤 WASD 探索工坊，點擊發光菱形調查科學機關。');
  };

  const handleHotspotClick = (hs: SceneHotspot) => {
    if (hs.kind === 'navigate' && hs.targetRoom) {
      soundEngine.playStep(audioMode);
      setSubtitleText(null);
      navigateRoom(hs.targetRoom);
    } else if (hs.kind === 'level' && hs.levelId) {
      soundEngine.playClick(audioMode);
      setSubtitleText(null);
      openLevel(hs.levelId);
    } else if (hs.kind === 'clue' && hs.clueText) {
      soundEngine.playClick(audioMode);
      setSubtitleText(hs.clueText);
    } else if (hs.kind === 'giftbox') {
      if (completedLevels.length === LEVELS.length || teacherMode) {
        soundEngine.playSparkle(audioMode);
        setView('outro');
      } else {
        soundEngine.playError(audioMode);
        setSubtitleText(
          `神祕禮盒仍被鎖定（目前進度 ${completedLevels.length}/12）。請探索左右兩翼與核心室修復全部自然科學模組！`
        );
      }
    }
  };

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#070D1D]">
      {/* 背景常駐 100vw × 100vh 探索世界（已備妥 16:9 商業繪本全景圖之房間啟用 2.5D 視差＋動態光塵） */}
      {view !== 'finale' &&
        (ROOMS[currentRoom].useParallaxIllustration ? (
          <ParallaxWorkshopStage
            currentRoom={currentRoom}
            completedLevels={completedLevels}
            onHotspotClick={handleHotspotClick}
          />
        ) : (
          <Workshop3DWorld
            currentRoom={currentRoom}
            completedLevels={completedLevels}
            onHotspotClick={handleHotspotClick}
          />
        ))}

      {/* 遊戲常駐極簡 HUD（非標題頁時顯示） */}
      {view !== 'intro' && (
        <GameHUD
          subtitleText={subtitleText}
          onDismissSubtitle={() => setSubtitleText(null)}
        />
      )}

      {/* 電影級全螢幕標題浮層（支援觀看 Blender 5.3 開場動畫或直接進入探索） */}
      {view === 'intro' && !playingIntroVideo && (
        <div className="fixed inset-0 z-30 flex flex-col items-center justify-end pb-14 sm:pb-20 px-6 bg-gradient-to-t from-[#050A18]/92 via-[#070D1D]/35 to-transparent">
          <div className="text-center space-y-5 max-w-xl">
            <h1 className="text-3xl sm:text-5xl font-black tracking-wider text-[#FDF6E3] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
              星光科學工坊
              <span className="block text-sm sm:text-lg font-bold tracking-[0.25em] text-[#72EFDD] mt-2">
                CHRISTMAS SCIENCE ESCAPE
              </span>
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick(audioMode);
                  setPlayingIntroVideo(true);
                }}
                className="h-12 px-7 rounded-full bg-gradient-to-r from-[#F4A261] to-[#E76F51] text-[#16213E] font-black text-sm sm:text-base flex items-center gap-2 shadow-[0_0_30px_rgba(244,162,97,0.45)] cursor-pointer hover:scale-105 transition"
              >
                <Film className="w-4 h-4" />
                觀看開場動畫並出發
              </button>

              <button
                type="button"
                onClick={handleStartGame}
                className="h-12 px-6 rounded-full game-hud-glass border-[#F4A261]/50 text-[#FDF6E3] font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer hover:border-[#72EFDD] transition"
              >
                <Play className="w-4 h-4 fill-current" />
                直接探索
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playSparkle(audioMode);
                  unlockAllForDemo();
                  setView('outro');
                }}
                className="h-12 px-5 rounded-full game-hud-glass border-[#72EFDD]/50 text-[#72EFDD] font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer hover:bg-[#72EFDD]/15 transition"
              >
                <Sparkles className="w-4 h-4" />
                預覽結局與水晶球
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 全螢幕開場動畫劇院（intro_story.webm/.mp4） */}
      {view === 'intro' && playingIntroVideo && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
          <video
            autoPlay
            controls
            playsInline
            crossOrigin="anonymous"
            poster={`${MEDIA_BASE_URL}/posters/intro_story.webp`}
            onEnded={() => {
              setPlayingIntroVideo(false);
              handleStartGame();
            }}
            className="w-full h-full object-contain"
          >
            <source src={`${MEDIA_BASE_URL}/videos/intro_story.webm`} type="video/webm" />
            <source src={`${MEDIA_BASE_URL}/videos/intro_story.mp4`} type="video/mp4" />
            <track
              kind="captions"
              src={`${MEDIA_BASE_URL}/subtitles/intro_story.vtt`}
              srcLang="zh-Hant"
              label="繁體中文字幕"
              default
            />
          </video>
          <button
            type="button"
            onClick={() => {
              setPlayingIntroVideo(false);
              handleStartGame();
            }}
            className="fixed bottom-6 right-6 z-50 h-11 px-5 rounded-full game-hud-glass border-[#72EFDD]/60 text-xs font-bold text-[#FDF6E3] flex items-center gap-1.5 cursor-pointer hover:bg-[#72EFDD]/20"
          >
            <SkipForward className="w-4 h-4 text-[#72EFDD]" />
            跳過開場，進入工坊
          </button>
        </div>
      )}

      {/* 全螢幕破關結尾動畫劇院（outro_celebration.webm/.mp4） */}
      {view === 'outro' && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
          <video
            autoPlay
            controls
            playsInline
            crossOrigin="anonymous"
            poster={`${MEDIA_BASE_URL}/posters/outro_celebration.webp`}
            onEnded={() => setView('finale')}
            className="w-full h-full object-contain"
          >
            <source src={`${MEDIA_BASE_URL}/videos/outro_celebration.webm`} type="video/webm" />
            <source src={`${MEDIA_BASE_URL}/videos/outro_celebration.mp4`} type="video/mp4" />
            <track
              kind="captions"
              src={`${MEDIA_BASE_URL}/subtitles/outro_celebration.vtt`}
              srcLang="zh-Hant"
              label="繁體中文字幕"
              default
            />
          </video>
          <button
            type="button"
            onClick={() => setView('finale')}
            className="fixed bottom-6 right-6 z-50 h-11 px-5 rounded-full bg-gradient-to-r from-[#72EFDD] to-[#F4A261] text-[#16213E] font-black text-xs flex items-center gap-1.5 cursor-pointer hover:scale-105 transition"
          >
            <Sparkles className="w-4 h-4" />
            前往拆開終極聖誕禮盒！
          </button>
        </div>
      )}

      {/* 關卡互動工作台疊層 */}
      {view === 'level' && <LevelPuzzleRouter level={activeLevel} />}

      {/* 終極全螢幕 3D 禮盒與科技聖誕水晶球 */}
      {view === 'finale' && (
        <Suspense
          fallback={
            <div className="fixed inset-0 flex items-center justify-center bg-[#060B18] text-xs text-[#72EFDD]">
              載入 3D 水晶球…
            </div>
          }
        >
          <GiftBoxFinale />
        </Suspense>
      )}
    </div>
  );
}
