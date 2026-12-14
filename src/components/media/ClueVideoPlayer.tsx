import { useRef, useState } from 'react';
import { Film, Play, RotateCcw, Gauge, Sparkles, Eye } from 'lucide-react';
import { LevelDefinition, MEDIA_BASE_URL } from '../../data/levels/levelsData';

interface ClueVideoPlayerProps {
  level: LevelDefinition;
}

export function ClueVideoPlayer({ level }: ClueVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [videoMissing, setVideoMissing] = useState(false);
  const [slowMo, setSlowMo] = useState(false);
  const [activeFrame, setActiveFrame] = useState(0);

  const webmSrc = `${MEDIA_BASE_URL}/videos/${level.videoSlug}.webm`;
  const mp4Src = `${MEDIA_BASE_URL}/videos/${level.videoSlug}.mp4`;
  const vttSrc = `${MEDIA_BASE_URL}/subtitles/${level.videoSlug}.vtt`;
  const posterSrc = `${MEDIA_BASE_URL}/posters/${level.videoSlug}.webp`;

  const handleStart = () => {
    setHasStarted(true);
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.playbackRate = slowMo ? 0.75 : 1;
        videoRef.current.play().catch(() => {
          setVideoMissing(true);
        });
      }
    }, 50);
  };

  const toggleSlowMo = () => {
    const next = !slowMo;
    setSlowMo(next);
    if (videoRef.current) {
      videoRef.current.playbackRate = next ? 0.75 : 1;
    }
  };

  return (
    <div className="cozy-card rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Film className="w-5 h-5 text-[#F4A261]" />
          <h3 className="font-bold text-[#FDF6E3] text-base sm:text-lg">
            任務線索微動畫（10–25 秒）
          </h3>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-[#72EFDD]/15 text-[#72EFDD] border border-[#72EFDD]/30">
          Blender / ComfyUI / Resolve 影音插槽
        </span>
      </div>

      {/* 觀看前觀察提問（Mayer 信號原則） */}
      <div className="mb-3 rounded-xl bg-[#F4A261]/12 border border-[#F4A261]/35 p-3 text-sm text-[#FDF6E3]/95 flex items-start gap-2.5">
        <Eye className="w-4 h-4 text-[#F4A261] shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-[#F4A261]">觀察任務：</span>
          {level.observationQuestion}
        </div>
      </div>

      {!hasStarted ? (
        <button
          type="button"
          onClick={handleStart}
          className="w-full min-h-[180px] rounded-xl bg-gradient-to-br from-[#1B4332]/80 via-[#16213E]/90 to-[#0F172A] border border-[#F4A261]/40 hover:border-[#72EFDD] transition-all flex flex-col items-center justify-center gap-3 p-6 cursor-pointer group"
        >
          <div className="w-16 h-16 rounded-full bg-[#F4A261] text-[#16213E] flex items-center justify-center shadow-lg shadow-[#F4A261]/30 group-hover:scale-110 transition-transform">
            <Play className="w-7 h-7 fill-current ml-0.5" />
          </div>
          <div className="text-center">
            <p className="font-bold text-base text-[#FDF6E3]">點擊播放「{level.roomTitle}」提示動畫</p>
            <p className="text-xs text-[#FDF6E3]/70 mt-1">
              支援繁體中文字幕、0.75 倍慢速重播；若尚未算圖完成則自動切換三格分鏡模式
            </p>
          </div>
        </button>
      ) : !videoMissing ? (
        <div className="space-y-3">
          <div className="relative rounded-xl overflow-hidden bg-black/70 border border-[#F4A261]/30 aspect-video">
            <video
              ref={videoRef}
              controls
              playsInline
              preload="metadata"
              poster={posterSrc}
              crossOrigin="anonymous"
              onError={() => setVideoMissing(true)}
              className="w-full h-full object-contain"
            >
              <source src={webmSrc} type="video/webm" />
              <source src={mp4Src} type="video/mp4" />
              <track
                kind="captions"
                src={vttSrc}
                srcLang="zh-Hant"
                label="繁體中文字幕"
                default
              />
            </video>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleSlowMo}
              className={`min-h-[44px] px-3.5 rounded-xl text-sm font-medium border flex items-center gap-1.5 cursor-pointer transition ${
                slowMo
                  ? 'bg-[#72EFDD]/20 border-[#72EFDD] text-[#72EFDD]'
                  : 'bg-[#16213E]/70 border-[#FDF6E3]/20 text-[#FDF6E3]/90 hover:border-[#F4A261]'
              }`}
            >
              <Gauge className="w-4 h-4" />
              {slowMo ? '0.75x 慢速觀察中' : '切換 0.75x 慢速'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.currentTime = 0;
                  videoRef.current.play().catch(() => setVideoMissing(true));
                }
              }}
              className="min-h-[44px] px-3.5 rounded-xl text-sm font-medium bg-[#16213E]/70 border border-[#FDF6E3]/20 text-[#FDF6E3]/90 hover:border-[#F4A261] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              重播線索
            </button>
            <button
              type="button"
              onClick={() => setVideoMissing(true)}
              className="min-h-[44px] px-3.5 rounded-xl text-sm font-medium bg-[#16213E]/70 border border-[#FDF6E3]/20 text-[#FDF6E3]/75 hover:text-[#FDF6E3] cursor-pointer ml-auto"
            >
              切換三格分鏡檢視
            </button>
          </div>
        </div>
      ) : (
        /* 低網速／尚未算圖之三格分鏡降級預覽（Storyboard Fallback） */
        <div className="space-y-3">
          <div className="rounded-xl bg-[#0F172A]/85 border border-[#72EFDD]/30 p-4">
            <div className="flex items-center justify-between text-xs text-[#72EFDD] mb-2">
              <span className="flex items-center gap-1.5 font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                分鏡漫畫線索模式（待放入 {level.videoSlug}.webm/.mp4 後自動升級影片）
              </span>
              <span className="font-mono">{level.storyboard[activeFrame].timeRange}</span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4 py-2">
              <div className="w-20 h-20 rounded-2xl bg-[#1B4332]/70 border border-[#F4A261]/40 flex items-center justify-center text-4xl shrink-0">
                {level.storyboard[activeFrame].emoji}
              </div>
              <div className="space-y-1.5 text-center sm:text-left">
                <p className="text-base font-bold text-[#FDF6E3]">
                  {level.storyboard[activeFrame].caption}
                </p>
                <p className="inline-block text-xs px-2.5 py-1 rounded-full bg-[#F4A261]/15 text-[#F4A261] border border-[#F4A261]/30">
                  關鍵視覺線索：{level.storyboard[activeFrame].visualCue}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {level.storyboard.map((frame, idx) => (
              <button
                key={frame.timeRange}
                type="button"
                onClick={() => setActiveFrame(idx)}
                className={`min-h-[48px] p-2 rounded-xl border text-left transition cursor-pointer ${
                  activeFrame === idx
                    ? 'bg-[#F4A261]/20 border-[#F4A261] text-[#FDF6E3]'
                    : 'bg-[#16213E]/70 border-[#FDF6E3]/15 text-[#FDF6E3]/70 hover:border-[#FDF6E3]/40'
                }`}
              >
                <div className="text-xs font-mono text-[#F4A261]">{frame.timeRange}</div>
                <div className="text-xs font-semibold truncate mt-0.5">
                  {frame.emoji} 影格 {idx + 1}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
