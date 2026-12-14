import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles, Text } from '@react-three/drei';
import * as THREE from 'three';

export function TechChristmasTree() {
  const ringsRef = useRef<THREE.Group>(null);
  const starRef = useRef<THREE.Mesh>(null);
  const textGroupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringsRef.current) {
      ringsRef.current.rotation.y = t * 0.45;
    }
    if (starRef.current) {
      starRef.current.rotation.y = -t * 0.9;
      starRef.current.position.y = 1.62 + Math.sin(t * 2.5) * 0.04;
    }
    if (textGroupRef.current) {
      textGroupRef.current.position.y = 0.72 + Math.sin(t * 1.8) * 0.03;
    }
  });

  const tiers = [
    { y: 0.28, r: 0.78, h: 0.56 },
    { y: 0.66, r: 0.62, h: 0.52 },
    { y: 1.0, r: 0.44, h: 0.46 },
    { y: 1.3, r: 0.27, h: 0.4 },
  ];

  return (
    <group position={[0, -0.78, 0]}>
      {/* 科技樹幹 */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.11, 0.16, 0.3, 12]} />
        <meshStandardMaterial color="#1f2937" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* 多層科技全息聖誕樹本體 + 線框電路層 */}
      {tiers.map((tier, idx) => (
        <group key={idx} position={[0, tier.y, 0]}>
          <mesh>
            <coneGeometry args={[tier.r, tier.h, 8]} />
            <meshStandardMaterial
              color="#0d3b3e"
              emissive="#0891b2"
              emissiveIntensity={0.65}
              metalness={0.6}
              roughness={0.25}
              transparent
              opacity={0.86}
            />
          </mesh>
          <mesh scale={1.03}>
            <coneGeometry args={[tier.r, tier.h, 8]} />
            <meshBasicMaterial color="#72EFDD" wireframe transparent opacity={0.55} />
          </mesh>
        </group>
      ))}

      {/* 環繞發光科技能量環（HDR 自發光觸發 Bloom） */}
      <group ref={ringsRef}>
        {[
          { y: 0.22, r: 0.82, color: '#72EFDD' },
          { y: 0.58, r: 0.65, color: '#F4A261' },
          { y: 0.92, r: 0.47, color: '#72EFDD' },
          { y: 1.22, r: 0.3, color: '#FFD166' },
        ].map((ring, idx) => (
          <mesh key={idx} position={[0, ring.y, 0]} rotation={[Math.PI / 2, 0, idx * 0.5]}>
            <torusGeometry args={[ring.r, 0.015, 8, 48]} />
            <meshStandardMaterial
              color={ring.color}
              emissive={ring.color}
              emissiveIntensity={1.9}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* 樹頂科技星辰 */}
      <mesh ref={starRef} position={[0, 1.62, 0]}>
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial
          color="#FFD166"
          emissive="#FFD166"
          emissiveIntensity={2.6}
          toneMapped={false}
        />
      </mesh>

      {/* 全息「Merry Christmas」立體發光字樣（Troika SDF，正反兩面皆可見） */}
      <group ref={textGroupRef} position={[0, 0.72, 0]}>
        <Text
          position={[0, 0.08, 0.68]}
          fontSize={0.17}
          letterSpacing={0.04}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.008}
          outlineColor="#0f172a"
        >
          Merry Christmas
          <meshStandardMaterial
            color="#FDF6E3"
            emissive="#72EFDD"
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </Text>
        <Text
          position={[0, 0.08, -0.68]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.17}
          letterSpacing={0.04}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.008}
          outlineColor="#0f172a"
        >
          Merry Christmas
          <meshStandardMaterial
            color="#FDF6E3"
            emissive="#F4A261"
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </Text>
      </group>

      {/* 科技聖誕樹周圍星塵粒子 */}
      <Sparkles
        count={48}
        scale={[1.8, 1.8, 1.8]}
        position={[0, 0.85, 0]}
        size={2.2}
        speed={0.45}
        color="#72EFDD"
      />
    </group>
  );
}
