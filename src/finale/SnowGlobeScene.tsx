import { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  OrbitControls,
  PerformanceMonitor,
  AdaptiveDpr,
  Stars,
  Environment,
} from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { Sparkles as SparklesIcon, ArrowLeft } from 'lucide-react';
import { TechChristmasTree } from './TechChristmasTree';
import { SantaSleighPath } from './SantaSleighPath';
import { VillageInstances } from './VillageInstances';
import { SnowShaderParticles } from './SnowShaderParticles';
import { useGameStore } from '../store/gameStore';
import { soundEngine } from '../audio/soundEngine';

type QualityTier = 'high' | 'medium' | 'low';

export function SnowGlobeScene() {
  const { setView, audioMode } = useGameStore();
  const [tier, setTier] = useState<QualityTier>('medium');
  const shakeImpulseRef = useRef(0);

  const triggerShake = async () => {
    soundEngine.playSparkle(audioMode);
    shakeImpulseRef.current = 1.85;
    const dm = window.DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof dm?.requestPermission === 'function') {
      try {
        await dm.requestPermission();
      } catch {
        // 靜默退回按鈕觸發
      }
    }
  };

  const snowCount = tier === 'high' ? 1600 : tier === 'medium' ? 950 : 450;

  return (
    <div className="fixed inset-0 w-screen h-screen bg-[#060B18]">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.25, 5.4], fov: 42 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#060B18']} />
        <PerformanceMonitor
          onDecline={() => setTier((prev) => (prev === 'high' ? 'medium' : 'low'))}
        />
        <AdaptiveDpr pixelated />

        <ambientLight intensity={0.44} color="#CBD5E1" />
        <directionalLight position={[4, 6, 5]} intensity={1.2} color="#FFF1D0" />
        <pointLight position={[0, 0.7, 0]} intensity={1.55} distance={5.0} color="#72EFDD" />
        <pointLight position={[0, -0.45, 1.3]} intensity={0.9} distance={3.8} color="#F4A261" />

        <Environment preset="night" />
        <Stars radius={28} depth={24} count={1400} factor={2.8} fade speed={0.45} />

        <group position={[0, 0.05, 0]}>
          <TechChristmasTree />
          <SantaSleighPath />
          <VillageInstances />
          <SnowShaderParticles count={snowCount} shakeImpulseRef={shakeImpulseRef} />

          {/* 水晶球玻璃罩 */}
          <mesh position={[0, 0.25, 0]}>
            <sphereGeometry args={[2.08, 56, 56]} />
            {tier === 'high' ? (
              <meshPhysicalMaterial
                color="#E0F7FA"
                transmission={0.92}
                thickness={0.35}
                roughness={0.04}
                ior={1.38}
                transparent
                opacity={0.95}
              />
            ) : (
              <meshPhysicalMaterial
                color="#BAE6FD"
                transparent
                opacity={0.16}
                roughness={0.05}
                metalness={0.1}
                clearcoat={1}
                clearcoatRoughness={0.04}
                depthWrite={false}
              />
            )}
          </mesh>

          {/* 典雅木質與鎏金底座 */}
          <mesh position={[0, -1.14, 0]}>
            <cylinderGeometry args={[1.95, 2.24, 0.58, 56]} />
            <meshStandardMaterial color="#3B1F1E" roughness={0.4} metalness={0.28} />
          </mesh>
          <mesh position={[0, -0.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.96, 0.048, 12, 64]} />
            <meshStandardMaterial
              color="#F4A261"
              emissive="#F4A261"
              emissiveIntensity={0.85}
              metalness={0.88}
              roughness={0.18}
            />
          </mesh>
        </group>

        <OrbitControls
          enablePan={false}
          minDistance={3.4}
          maxDistance={8.5}
          minPolarAngle={Math.PI * 0.18}
          maxPolarAngle={Math.PI * 0.56}
          autoRotate
          autoRotateSpeed={0.5}
          regress
        />

        {tier !== 'low' && (
          <EffectComposer>
            <Bloom mipmapBlur luminanceThreshold={1.0} intensity={0.9} />
          </EffectComposer>
        )}
      </Canvas>

      {/* 極簡底部浮動控制列（無多餘標題與網頁邊框） */}
      <div className="fixed bottom-6 inset-x-0 z-30 flex items-center justify-center gap-2.5 px-4 pointer-events-none">
        <button
          type="button"
          onClick={() => setView('explore')}
          title="返回工坊探索"
          className="pointer-events-auto h-11 px-4 rounded-full game-hud-glass hover:border-[#F4A261] text-xs font-bold text-[#FDF6E3] flex items-center gap-1.5 cursor-pointer transition"
        >
          <ArrowLeft className="w-4 h-4 text-[#F4A261]" />
          返回
        </button>

        <button
          type="button"
          onClick={triggerShake}
          className="pointer-events-auto h-11 px-6 rounded-full bg-gradient-to-r from-[#72EFDD] to-[#F4A261] text-[#16213E] font-black text-xs sm:text-sm shadow-[0_0_24px_rgba(114,239,221,0.4)] flex items-center gap-2 cursor-pointer hover:scale-105 transition"
        >
          <SparklesIcon className="w-4 h-4" />
          搖晃水晶球
        </button>

        <div className="pointer-events-auto flex items-center rounded-full game-hud-glass p-1">
          {(['low', 'medium', 'high'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTier(t)}
              className={`h-9 px-2.5 rounded-full text-[11px] font-bold cursor-pointer transition ${
                tier === t ? 'bg-[#72EFDD] text-[#16213E]' : 'text-[#FDF6E3]/70 hover:text-[#FDF6E3]'
              }`}
            >
              {t === 'low' ? '省電' : t === 'medium' ? '平衡' : '極致'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
