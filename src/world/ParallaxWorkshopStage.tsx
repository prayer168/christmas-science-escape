import { useEffect, useRef, useState } from 'react';
import { ROOMS, RoomId, SceneHotspot } from '../data/worldMap';

interface ParallaxWorkshopStageProps {
  currentRoom: RoomId;
  completedLevels: string[];
  onHotspotClick: (hotspot: SceneHotspot) => void;
}

/** 輕量全螢幕動態光塵與聖誕微雪 Canvas 層（60fps） */
function AmbientParticlesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 58 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.1 + Math.random() * 2.6,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.12 - Math.random() * 0.28,
      alpha: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() > 0.38,
    }));

    const draw = (t: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx + Math.sin(t * 0.0008 + p.phase) * 0.18;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = canvas.height + 12;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -12) p.x = canvas.width + 12;
        if (p.x > canvas.width + 12) p.x = -12;

        const twinkle = 0.65 + 0.35 * Math.sin(t * 0.002 + p.phase);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
        if (p.warm) {
          grad.addColorStop(0, `rgba(254, 240, 199, ${p.alpha * twinkle})`);
          grad.addColorStop(0.5, `rgba(244, 162, 97, ${p.alpha * 0.45 * twinkle})`);
          grad.addColorStop(1, 'rgba(244, 162, 97, 0)');
        } else {
          grad.addColorStop(0, `rgba(236, 254, 255, ${p.alpha * twinkle})`);
          grad.addColorStop(0.5, `rgba(114, 239, 221, ${p.alpha * 0.4 * twinkle})`);
          grad.addColorStop(1, 'rgba(114, 239, 221, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-10 w-full h-full" />;
}

export function ParallaxWorkshopStage({
  currentRoom,
  completedLevels,
  onHotspotClick,
}: ParallaxWorkshopStageProps) {
  const room = ROOMS[currentRoom];
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  // 房間切換電影級微縮放轉場
  useEffect(() => {
    setTransitioning(true);
    const timer = window.setTimeout(() => setTransitioning(false), 320);
    return () => window.clearTimeout(timer);
  }, [currentRoom]);

  // 滑鼠 2.5D 視差環視
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#060B18]">
      {/* 2.5D 商業級繪本全景場景層（隨滑鼠平滑視差移動） */}
      <div
        className="absolute inset-0 w-full h-full transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `scale(${transitioning ? 1.09 : 1.055}) translate3d(${-parallax.x * 16}px, ${-parallax.y * 10}px, 0)`,
        }}
      >
        <img
          key={room.bgImage}
          src={room.bgImage}
          alt={room.title}
          className={`w-full h-full object-cover select-none transition-opacity duration-500 ${
            transitioning ? 'opacity-75' : 'opacity-100'
          }`}
          draggable={false}
        />

        {/* 電影級暗角與暖光漸層氛圍 */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(244,162,97,0.04) 0%, rgba(7,13,29,0.22) 65%, rgba(5,9,20,0.72) 100%)',
          }}
        />

        {/* 精準貼合場景物件的 2.5D 互動熱點準星 */}
        {room.hotspots.map((hs) => {
          const done = !!hs.levelId && completedLevels.includes(hs.levelId);
          const isGift = hs.kind === 'giftbox';
          const isNav = hs.kind === 'navigate';
          const isHovered = hoveredId === hs.id;

          const accent = done
            ? '#72EFDD'
            : isGift
            ? '#FFD166'
            : isNav
            ? '#93C5FD'
            : '#F4A261';

          return (
            <div
              key={hs.id}
              style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <button
                type="button"
                onClick={() => onHotspotClick(hs)}
                onMouseEnter={() => setHoveredId(hs.id)}
                onMouseLeave={() => setHoveredId(null)}
                aria-label={hs.label}
                className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
              >
                {/* 脈衝星光外環 */}
                <span
                  className="absolute w-11 h-11 rounded-full animate-pulse-ring pointer-events-none"
                  style={{ border: `2px solid ${accent}` }}
                />

                {/* 菱形／圓形遊戲準星核心 */}
                <span
                  className="relative w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-transform duration-200 group-hover:scale-125 shadow-[0_0_20px_rgba(0,0,0,0.7)]"
                  style={{
                    background: 'rgba(9, 16, 33, 0.78)',
                    border: `2px solid ${accent}`,
                    boxShadow: `0 0 18px ${accent}66`,
                  }}
                >
                  <span
                    className="w-2.5 h-2.5 rotate-45 transition-transform duration-300 group-hover:rotate-90"
                    style={{ backgroundColor: accent }}
                  />
                </span>

                {/* 簡潔遊戲標籤（常駐輕透明，Hover 強化亮度） */}
                <span
                  className={`mt-2 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap backdrop-blur-md transition-all duration-200 shadow-[0_6px_20px_rgba(0,0,0,0.75)] ${
                    isHovered
                      ? 'bg-[#091021]/95 text-[#FDF6E3] scale-105'
                      : 'bg-[#091021]/72 text-[#FDF6E3]/90'
                  }`}
                  style={{
                    border: `1px solid ${isHovered ? accent : 'rgba(253,246,227,0.22)'}`,
                  }}
                >
                  {hs.label}
                  {done && <span className="ml-1.5 text-[#72EFDD]">✓</span>}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* 前景動態暖光塵埃與微雪粒子 */}
      <AmbientParticlesCanvas />
    </div>
  );
}
