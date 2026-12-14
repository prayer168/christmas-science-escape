import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface GiftDrop {
  phaseOffset: number;
  color: string;
}

const GIFT_DROPS: GiftDrop[] = [
  { phaseOffset: 0.0, color: '#F4A261' },
  { phaseOffset: 0.33, color: '#72EFDD' },
  { phaseOffset: 0.66, color: '#EF4444' },
];

export function SantaSleighPath() {
  const sleighRef = useRef<THREE.Group>(null);
  const giftRefs = useRef<(THREE.Mesh | null)[]>([]);

  // 球體上半部 3D 環形天際飛行軌道
  const curve = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const segments = 12;
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const r = 1.42;
      const y = 0.88 + Math.sin(angle * 2) * 0.22;
      pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    return new THREE.CatmullRomCurve3(pts, true);
  }, []);

  const nextPos = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    const t = (elapsed * 0.095) % 1;

    if (sleighRef.current) {
      const pos = curve.getPointAt(t);
      curve.getPointAt((t + 0.015) % 1, nextPos);
      sleighRef.current.position.copy(pos);
      sleighRef.current.lookAt(nextPos);
    }

    // 禮物由雪橇軌跡緩緩飄落至地面村莊
    GIFT_DROPS.forEach((drop, idx) => {
      const mesh = giftRefs.current[idx];
      if (!mesh) return;
      const cycle = (elapsed * 0.22 + drop.phaseOffset) % 1;
      const originT = (t - cycle * 0.18 + 1) % 1;
      const origin = curve.getPointAt(originT);
      mesh.position.set(
        origin.x * (1 - cycle * 0.2),
        THREE.MathUtils.lerp(origin.y - 0.1, -0.72, cycle),
        origin.z * (1 - cycle * 0.2)
      );
      mesh.rotation.y = elapsed * 2 + idx;
      const scale = cycle < 0.85 ? 1 : (1 - cycle) / 0.15;
      mesh.scale.setScalar(Math.max(0.001, scale));
    });
  });

  return (
    <group>
      {/* 聖誕老公公與馴鹿雪橇 */}
      <group ref={sleighRef}>
        {/* 紅色雪橇車身 */}
        <mesh position={[0, 0, -0.05]}>
          <boxGeometry args={[0.18, 0.11, 0.3]} />
          <meshStandardMaterial color="#9B2226" roughness={0.35} metalness={0.2} />
        </mesh>
        {/* 金色雪橇滑板 */}
        <mesh position={[-0.09, -0.08, -0.05]}>
          <boxGeometry args={[0.02, 0.02, 0.38]} />
          <meshStandardMaterial color="#FFD166" emissive="#F4A261" emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[0.09, -0.08, -0.05]}>
          <boxGeometry args={[0.02, 0.02, 0.38]} />
          <meshStandardMaterial color="#FFD166" emissive="#F4A261" emissiveIntensity={0.8} />
        </mesh>

        {/* 可愛聖誕老公公 */}
        <mesh position={[0, 0.11, -0.08]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color="#DC2626" />
        </mesh>
        <mesh position={[0, 0.2, -0.08]}>
          <sphereGeometry args={[0.052, 10, 10]} />
          <meshStandardMaterial color="#FDE68A" />
        </mesh>
        <mesh position={[0, 0.26, -0.08]}>
          <coneGeometry args={[0.05, 0.09, 8]} />
          <meshStandardMaterial color="#DC2626" />
        </mesh>

        {/* 領航馴鹿魯道夫（發光紅鼻子） */}
        <group position={[0, 0.02, 0.32]}>
          <mesh>
            <boxGeometry args={[0.09, 0.09, 0.18]} />
            <meshStandardMaterial color="#92400E" />
          </mesh>
          <mesh position={[0, 0.08, 0.08]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color="#B45309" />
          </mesh>
          <mesh position={[0, 0.08, 0.135]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial
              color="#FF2E63"
              emissive="#FF2E63"
              emissiveIntensity={3.0}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* 雪橇後方星光尾跡 */}
        <mesh position={[0, 0, -0.32]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial
            color="#72EFDD"
            emissive="#72EFDD"
            emissiveIntensity={2.4}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* 空投中的發光小禮物 */}
      {GIFT_DROPS.map((drop, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            giftRefs.current[idx] = el;
          }}
        >
          <boxGeometry args={[0.075, 0.075, 0.075]} />
          <meshStandardMaterial
            color={drop.color}
            emissive={drop.color}
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
