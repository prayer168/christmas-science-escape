import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Sparkles, Stars, Environment, Float } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { RoomId, ROOMS, SceneHotspot } from '../data/worldMap';

interface Workshop3DWorldProps {
  currentRoom: RoomId;
  completedLevels: string[];
  onHotspotClick: (hotspot: SceneHotspot) => void;
}

const ROOM_CAMERA: Record<RoomId, { pos: [number, number, number]; look: [number, number, number] }> = {
  grand_hall: { pos: [0, 2.35, 8.6], look: [0, 1.55, 0] },
  wing_grade3: { pos: [-11.5, 2.25, 6.2], look: [-11.5, 1.45, -1.5] },
  wing_grade4: { pos: [11.5, 2.25, 6.2], look: [11.5, 1.45, -1.5] },
  wing_grade56: { pos: [0, 2.45, -6.2], look: [0, 1.55, -15.5] },
};

/** 3D 物件上的極簡遊戲互動準星（Hover 才展開簡短名稱） */
function DiegeticBeacon({
  position,
  hotspot,
  done,
  onClick,
}: {
  position: [number, number, number];
  hotspot: SceneHotspot;
  done: boolean;
  onClick: (h: SceneHotspot) => void;
}) {
  const accent = done ? '#72EFDD' : hotspot.kind === 'giftbox' ? '#FFD166' : '#F4A261';
  return (
    <group position={position}>
      <Float speed={2.4} floatIntensity={0.18}>
        <mesh onClick={() => onClick(hotspot)}>
          <octahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
      </Float>
      <Html center distanceFactor={9} zIndexRange={[10, 0]}>
        <button
          type="button"
          onClick={() => onClick(hotspot)}
          className="group relative flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#091021]/82 hover:bg-[#132242]/95 border border-[#F4A261]/55 hover:border-[#72EFDD] text-[#FDF6E3] text-xs font-bold whitespace-nowrap shadow-[0_4px_18px_rgba(0,0,0,0.65)] backdrop-blur-md transition-all cursor-pointer hover:scale-105"
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: accent, boxShadow: `0 0 8px ${accent}` }}
          />
          <span>{hotspot.label}</span>
          {done && <span className="text-[#72EFDD] text-[10px]">✓</span>}
        </button>
      </Html>
    </group>
  );
}

/** 順滑第一人稱鏡頭飛行 + 細微滑鼠環視視差 */
function FirstPersonCameraRig({ currentRoom }: { currentRoom: RoomId }) {
  const { camera } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const currentLook = useMemo(() => new THREE.Vector3(0, 1.55, 0), []);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useFrame((_, delta) => {
    const cfg = ROOM_CAMERA[currentRoom];
    targetPos.set(cfg.pos[0] + mouse.current.x * 0.35, cfg.pos[1] - mouse.current.y * 0.18, cfg.pos[2]);
    targetLook.set(cfg.look[0] + mouse.current.x * 0.65, cfg.look[1] - mouse.current.y * 0.3, cfg.look[2]);

    const t = Math.min(1, delta * 3.2);
    camera.position.lerp(targetPos, t);
    currentLook.lerp(targetLook, t);
    camera.lookAt(currentLook);
  });

  return null;
}

/** 懸掛式暖光聖誕串燈 */
function FairyLightString({ from, to, count = 11 }: { from: [number, number, number]; to: [number, number, number]; count?: number }) {
  const bulbs = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1);
      const sag = Math.sin(f * Math.PI) * 0.65;
      arr.push([
        THREE.MathUtils.lerp(from[0], to[0], f),
        THREE.MathUtils.lerp(from[1], to[1], f) - sag,
        THREE.MathUtils.lerp(from[2], to[2], f),
      ]);
    }
    return arr;
  }, [from, to, count]);

  return (
    <group>
      {bulbs.map((p, idx) => (
        <mesh key={idx} position={p}>
          <sphereGeometry args={[0.065, 8, 8]} />
          <meshStandardMaterial
            color={idx % 3 === 0 ? '#72EFDD' : '#FFD166'}
            emissive={idx % 3 === 0 ? '#72EFDD' : '#F4A261'}
            emissiveIntensity={2.3}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/** 精緻聖誕松樹裝飾 */
function DecoratedPine({ position, scale = 1, lit = true }: { position: [number, number, number]; scale?: number; lit?: boolean }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.16, 0.24, 0.8, 10]} />
        <meshStandardMaterial color="#3E2723" roughness={0.9} />
      </mesh>
      {[
        { y: 1.15, r: 1.05, h: 1.1 },
        { y: 1.9, r: 0.82, h: 1.0 },
        { y: 2.55, r: 0.56, h: 0.88 },
        { y: 3.1, r: 0.32, h: 0.72 },
      ].map((t, i) => (
        <mesh key={i} position={[0, t.y, 0]}>
          <coneGeometry args={[t.r, t.h, 10]} />
          <meshStandardMaterial color="#163A2B" roughness={0.75} />
        </mesh>
      ))}
      {lit &&
        [
          [0.55, 1.2, 0.55],
          [-0.6, 1.4, 0.4],
          [0.35, 2.0, 0.45],
          [-0.4, 2.2, 0.35],
          [0.18, 2.75, 0.25],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#FFD166' : '#EF4444'}
              emissive={i % 2 === 0 ? '#F4A261' : '#EF4444'}
              emissiveIntensity={2.0}
              toneMapped={false}
            />
          </mesh>
        ))}
      <mesh position={[0, 3.56, 0]}>
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial
          color="#FFD166"
          emissive="#FFD166"
          emissiveIntensity={lit ? 2.5 : 0.3}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/** 中央大廳：八角黃銅底座＋神祕鎖定聖誕禮盒＋12 道星光能量環 */
function CentralGiftPedestal({ completedCount }: { completedCount: number }) {
  const ringRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ringRef.current) ringRef.current.rotation.y = clock.getElapsedTime() * 0.35;
  });

  return (
    <group position={[0, 0, 1.2]}>
      {/* 八角深木與黃銅底座 */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[1.25, 1.55, 0.9, 8]} />
        <meshStandardMaterial color="#2A1B1E" roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.92, 0]}>
        <cylinderGeometry args={[1.3, 1.3, 0.08, 8]} />
        <meshStandardMaterial color="#D4A373" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* 神祕紅金聖誕禮盒（盒縫透出冰晶青微光） */}
      <mesh position={[0, 1.48, 0]}>
        <boxGeometry args={[1.1, 1.0, 1.1]} />
        <meshStandardMaterial color="#8B1E24" roughness={0.35} metalness={0.2} />
      </mesh>
      {/* 盒縫全息微光 */}
      <mesh position={[0, 1.88, 0]}>
        <boxGeometry args={[1.14, 0.06, 1.14]} />
        <meshStandardMaterial color="#72EFDD" emissive="#72EFDD" emissiveIntensity={2.6} toneMapped={false} />
      </mesh>
      {/* 盒蓋 */}
      <mesh position={[0, 2.02, 0]}>
        <boxGeometry args={[1.2, 0.22, 1.2]} />
        <meshStandardMaterial color="#9B2226" roughness={0.32} metalness={0.2} />
      </mesh>
      {/* 十字金色緞帶 */}
      <mesh position={[0, 1.55, 0]}>
        <boxGeometry args={[1.24, 1.18, 0.16]} />
        <meshStandardMaterial color="#F4A261" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.55, 0]}>
        <boxGeometry args={[0.16, 1.18, 1.24]} />
        <meshStandardMaterial color="#F4A261" metalness={0.75} roughness={0.25} />
      </mesh>

      {/* 環繞底座的 12 顆星光能量球 */}
      <group ref={ringRef} position={[0, 1.05, 0]}>
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const lit = i < completedCount;
          return (
            <mesh key={i} position={[Math.cos(angle) * 1.48, 0, Math.sin(angle) * 1.48]}>
              <sphereGeometry args={[0.085, 10, 10]} />
              <meshStandardMaterial
                color={lit ? '#72EFDD' : '#334155'}
                emissive={lit ? '#72EFDD' : '#0F172A'}
                emissiveIntensity={lit ? 2.5 : 0.1}
                toneMapped={false}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/** 整個 3D 星光科學工坊建築群 */
function WorkshopArchitecture({
  currentRoom,
  completedLevels,
  onHotspotClick,
}: Workshop3DWorldProps) {
  const roomData = ROOMS[currentRoom];

  // 各房間 3D Hotspot 對應世界座標
  const hotspotCoords: Record<string, [number, number, number]> = {
    // Grand Hall
    hs_giftbox: [0, 2.55, 1.2],
    hs_door_g3: [-4.6, 2.1, 1.8],
    hs_door_g4: [4.6, 2.1, 1.8],
    hs_door_g56: [0, 2.3, -4.6],
    hs_elf_note: [-2.1, 1.1, 3.6],
    // Grade 3 Wing
    hs_g3_1: [-14.2, 1.7, -0.8],
    hs_g3_2: [-11.5, 1.65, -1.8],
    hs_g3_3: [-8.8, 1.8, -0.9],
    // Grade 4 Wing
    hs_g4_1: [8.8, 1.7, -0.9],
    hs_g4_2: [11.5, 2.0, -1.8],
    hs_g4_3: [14.2, 2.1, -0.9],
    // Grade 5-6 Core Lab
    hs_g5_1: [-3.4, 1.7, -13.5],
    hs_g5_2: [-1.8, 1.8, -15.6],
    hs_g5_3: [3.4, 1.9, -13.5],
    hs_g6_1: [2.1, 1.5, -15.4],
    hs_g6_2: [0, 3.1, -15.0],
    hs_g6_3: [0, 1.55, -14.0],
  };

  return (
    <group>
      {/* 溫潤深橡木地板 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
        <planeGeometry args={[46, 36]} />
        <meshStandardMaterial color="#1E1826" roughness={0.65} metalness={0.12} />
      </mesh>

      {/* === 1. 中央大廳（Grand Hall）=== */}
      <group>
        {/* 兩側高聳聖誕松樹 */}
        <DecoratedPine position={[-3.8, 0, -2.2]} scale={1.15} />
        <DecoratedPine position={[3.8, 0, -2.2]} scale={1.15} />
        {/* 拱形極光落地窗背牆 */}
        <mesh position={[0, 3.2, -5.2]}>
          <boxGeometry args={[12, 6.4, 0.35]} />
          <meshStandardMaterial color="#172038" roughness={0.85} />
        </mesh>
        {/* 發光極光窗框 */}
        <mesh position={[0, 3.3, -4.98]}>
          <planeGeometry args={[3.4, 4.2]} />
          <meshStandardMaterial
            color="#0B2447"
            emissive="#164E63"
            emissiveIntensity={1.15}
            roughness={0.2}
          />
        </mesh>
        {/* 左右拱門木柱 */}
        {[-5.4, 5.4].map((x, idx) => (
          <mesh key={idx} position={[x, 2.6, 1.5]}>
            <boxGeometry args={[0.5, 5.2, 0.8]} />
            <meshStandardMaterial color="#3B231E" roughness={0.7} />
          </mesh>
        ))}
        <FairyLightString from={[-5.2, 4.4, 2.2]} to={[5.2, 4.4, 2.2]} count={13} />
        <FairyLightString from={[-4.8, 4.2, -1.8]} to={[4.8, 4.2, -1.8]} count={11} />
        <CentralGiftPedestal completedCount={completedLevels.length} />
      </group>

      {/* === 2. 左翼：三年級磁力雪橇走廊與聖誕溫室 === */}
      <group position={[-11.5, 0, -1.5]}>
        <pointLight position={[0, 3.8, 1.5]} intensity={2.2} distance={12} color="#F4A261" />
        <mesh position={[0, 3, -2.2]}>
          <boxGeometry args={[9.5, 6, 0.3]} />
          <meshStandardMaterial color="#18243D" roughness={0.85} />
        </mesh>
        {/* 左側磁力冰道實驗台 */}
        <mesh position={[-2.7, 0.75, 0.5]}>
          <boxGeometry args={[2.2, 1.1, 1.4]} />
          <meshStandardMaterial color="#3A2520" roughness={0.7} />
        </mesh>
        <mesh position={[-2.7, 1.35, 0.5]}>
          <boxGeometry args={[2.0, 0.1, 1.1]} />
          <meshStandardMaterial color="#BAE6FD" emissive="#38BDF8" emissiveIntensity={0.6} roughness={0.15} />
        </mesh>
        {/* 中央熱可可氣壓桌 */}
        <mesh position={[0, 0.75, -0.3]}>
          <boxGeometry args={[2.0, 1.1, 1.2]} />
          <meshStandardMaterial color="#3A2520" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.55, -0.3]}>
          <cylinderGeometry args={[0.28, 0.34, 0.55, 16]} />
          <meshStandardMaterial color="#D97706" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* 右側發光玻璃溫室 */}
        <mesh position={[2.7, 1.5, 0.5]}>
          <boxGeometry args={[2.0, 2.4, 1.6]} />
          <meshPhysicalMaterial color="#A7F3D0" transparent opacity={0.25} roughness={0.1} />
        </mesh>
        <mesh position={[2.7, 0.9, 0.5]}>
          <coneGeometry args={[0.55, 1.1, 8]} />
          <meshStandardMaterial color="#15803D" emissive="#22C55E" emissiveIntensity={0.5} />
        </mesh>
        <FairyLightString from={[-4.2, 4.2, 0.5]} to={[4.2, 4.2, 0.5]} count={11} />
      </group>

      {/* === 3. 右翼：四年級薑餅配電室與北極天文台 === */}
      <group position={[11.5, 0, -1.5]}>
        <pointLight position={[0, 3.8, 1.5]} intensity={2.2} distance={12} color="#FFD166" />
        <mesh position={[0, 3, -2.2]}>
          <boxGeometry args={[9.5, 6, 0.3]} />
          <meshStandardMaterial color="#1B223B" roughness={0.85} />
        </mesh>
        {/* 左側糖漿虹吸台 */}
        <mesh position={[-2.7, 0.75, 0.5]}>
          <boxGeometry args={[2.1, 1.1, 1.3]} />
          <meshStandardMaterial color="#5C3A21" roughness={0.7} />
        </mesh>
        <mesh position={[-3.0, 1.6, 0.5]}>
          <cylinderGeometry args={[0.22, 0.22, 0.6, 12]} />
          <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.8} transparent opacity={0.85} />
        </mesh>
        {/* 中央配電聖誕樹（G4-2 破關後亮燈！） */}
        <DecoratedPine position={[0, 0, -0.4]} scale={1.05} lit={completedLevels.includes('G4-2')} />
        {/* 右側天文台發光弦月與黃銅星盤 */}
        <mesh position={[2.7, 2.2, -1.9]}>
          <circleGeometry args={[0.95, 32]} />
          <meshStandardMaterial color="#FEF08A" emissive="#FDE047" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
        <mesh position={[2.7, 1.25, 0.5]} rotation={[0.4, 0.3, 0]}>
          <torusGeometry args={[0.55, 0.05, 10, 32]} />
          <meshStandardMaterial color="#F4A261" metalness={0.9} roughness={0.2} />
        </mesh>
        <FairyLightString from={[-4.2, 4.2, 0.5]} to={[4.2, 4.2, 0.5]} count={11} />
      </group>

      {/* === 4. 深處核心：五六年級魔藥壁爐與極地核心控制室 === */}
      <group position={[0, 0, -14.5]}>
        <pointLight position={[0, 4.2, 2.0]} intensity={2.4} distance={14} color="#72EFDD" />
        <pointLight position={[-2.5, 1.8, -0.5]} intensity={1.8} distance={7} color="#F97316" />
        <mesh position={[0, 3.2, -2.5]}>
          <boxGeometry args={[12, 6.4, 0.35]} />
          <meshStandardMaterial color="#141C33" roughness={0.85} />
        </mesh>
        {/* 左側魔藥燒杯台（粉紅／紫／藍綠發光液體） */}
        <mesh position={[-3.4, 0.75, 0.8]}>
          <boxGeometry args={[2.2, 1.1, 1.3]} />
          <meshStandardMaterial color="#2D1E2F" roughness={0.7} />
        </mesh>
        {[
          { x: -3.9, c: '#FF6B9D' },
          { x: -3.4, c: '#9D4EDD' },
          { x: -2.9, c: '#2EC4B6' },
        ].map((f, i) => (
          <mesh key={i} position={[f.x, 1.55, 0.8]}>
            <coneGeometry args={[0.2, 0.48, 12]} />
            <meshStandardMaterial color={f.c} emissive={f.c} emissiveIntensity={1.9} toneMapped={false} />
          </mesh>
        ))}
        {/* 壁爐暖火 */}
        <mesh position={[-1.8, 1.2, -1.4]}>
          <boxGeometry args={[1.6, 2.2, 1.0]} />
          <meshStandardMaterial color="#334155" roughness={0.9} />
        </mesh>
        <mesh position={[-1.8, 0.65, -0.88]}>
          <coneGeometry args={[0.38, 0.7, 7]} />
          <meshStandardMaterial color="#FB923C" emissive="#F97316" emissiveIntensity={2.8} toneMapped={false} />
        </mesh>
        {/* 中央電磁吊車與重物升降台 */}
        <mesh position={[0, 2.9, -0.6]}>
          <cylinderGeometry args={[0.45, 0.45, 0.7, 16]} />
          <meshStandardMaterial color="#B45309" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 2.9, -0.6]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.55, 0.04, 8, 32]} />
          <meshStandardMaterial color="#72EFDD" emissive="#72EFDD" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.5, 0.4]}>
          <boxGeometry args={[2.0, 0.6, 1.4]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
        </mesh>
        {/* 右側植物生態艙 */}
        <mesh position={[3.4, 1.5, 0.8]}>
          <cylinderGeometry args={[0.85, 0.85, 2.2, 20]} />
          <meshPhysicalMaterial color="#6EE7B7" transparent opacity={0.24} roughness={0.1} />
        </mesh>
        <mesh position={[3.4, 1.1, 0.8]}>
          <dodecahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial color="#10B981" emissive="#34D399" emissiveIntensity={1.1} />
        </mesh>
        <FairyLightString from={[-5.2, 4.5, 0.5]} to={[5.2, 4.5, 0.5]} count={13} />
      </group>

      {/* 當前房間的 3D 互動熱點準星 */}
      {roomData.hotspots.map((hs) => {
        const pos = hotspotCoords[hs.id];
        if (!pos) return null;
        const done = !!hs.levelId && completedLevels.includes(hs.levelId);
        return (
          <DiegeticBeacon
            key={hs.id}
            position={pos}
            hotspot={hs}
            done={done}
            onClick={onHotspotClick}
          />
        );
      })}
    </group>
  );
}

export function Workshop3DWorld(props: Workshop3DWorldProps) {
  return (
    <div className="fixed inset-0 w-screen h-screen bg-[#070D1D]">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 2.35, 8.6], fov: 50 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#081024']} />
        <fog attach="fog" args={['#081024', 12, 34]} />

        <ambientLight intensity={0.45} color="#CBD5E1" />
        <directionalLight position={[6, 10, 8]} intensity={1.1} color="#FFE8C2" />
        <pointLight position={[0, 3.8, 2.2]} intensity={2.2} distance={15} color="#F4A261" />

        <Environment preset="night" />
        <Stars radius={45} depth={30} count={1400} factor={2.8} fade speed={0.4} />
        <Sparkles count={120} scale={[26, 8, 26]} position={[0, 3.5, -4]} size={2.2} speed={0.28} color="#FDF6E3" />

        <FirstPersonCameraRig currentRoom={props.currentRoom} />
        <WorkshopArchitecture {...props} />

        <EffectComposer>
          <Bloom mipmapBlur luminanceThreshold={1.08} intensity={0.72} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
