import { useMemo } from 'react';

interface HouseSpec {
  pos: [number, number, number];
  rotY: number;
  wallColor: string;
  roofColor: string;
}

const HOUSES: HouseSpec[] = [
  { pos: [-1.18, -0.78, 0.55], rotY: 0.65, wallColor: '#D4A373', roofColor: '#9B2226' },
  { pos: [1.15, -0.78, 0.58], rotY: -0.75, wallColor: '#E9C46A', roofColor: '#264653' },
  { pos: [-1.05, -0.78, -0.78], rotY: 2.35, wallColor: '#F4A261', roofColor: '#9B2226' },
  { pos: [1.08, -0.78, -0.72], rotY: -2.25, wallColor: '#DDA15E', roofColor: '#1B4332' },
  { pos: [0.05, -0.78, -1.28], rotY: Math.PI, wallColor: '#E76F51', roofColor: '#264653' },
];

const SNOWMEN: [number, number, number][] = [
  [-0.58, -0.78, 1.05],
  [0.65, -0.78, 1.02],
  [0.82, -0.78, -0.05],
];

const VILLAGERS: { pos: [number, number, number]; coat: string }[] = [
  { pos: [-0.22, -0.78, 1.2], coat: '#EF4444' },
  { pos: [0.22, -0.78, 1.18], coat: '#38BDF8' },
  { pos: [-0.95, -0.78, 0.08], coat: '#F59E0B' },
  { pos: [0.92, -0.78, 0.25], coat: '#A855F7' },
];

export function VillageInstances() {
  const miniTrees = useMemo<[number, number, number][]>(
    () => [
      [-1.42, -0.78, 0.05],
      [-1.32, -0.78, -0.35],
      [1.4, -0.78, 0.02],
      [1.32, -0.78, -0.32],
      [-0.55, -0.78, -1.25],
      [0.62, -0.78, -1.22],
      [-0.82, -0.78, 0.92],
      [0.88, -0.78, 0.85],
    ],
    []
  );

  const lamps = useMemo<[number, number, number][]>(
    () => [
      [-0.78, -0.78, 0.65],
      [0.78, -0.78, 0.65],
      [-0.72, -0.78, -0.62],
      [0.72, -0.78, -0.62],
    ],
    []
  );

  return (
    <group>
      {/* 雪白大地圓盤 */}
      <mesh position={[0, -0.86, 0]} receiveShadow>
        <cylinderGeometry args={[1.92, 1.84, 0.18, 48]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.85} metalness={0.05} />
      </mesh>

      {/* 溫暖發光微縮小木屋 */}
      {HOUSES.map((house, idx) => (
        <group key={idx} position={house.pos} rotation={[0, house.rotY, 0]}>
          <mesh position={[0, 0.14, 0]}>
            <boxGeometry args={[0.34, 0.28, 0.28]} />
            <meshStandardMaterial color={house.wallColor} roughness={0.8} />
          </mesh>
          {/* 積雪屋頂 */}
          <mesh position={[0, 0.36, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.29, 0.22, 4]} />
            <meshStandardMaterial color={house.roofColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.4, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.24, 0.14, 4]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.9} />
          </mesh>
          {/* 溫暖亮燈窗戶（觸發柔和 Bloom） */}
          <mesh position={[-0.07, 0.15, 0.145]}>
            <planeGeometry args={[0.07, 0.08]} />
            <meshStandardMaterial
              color="#FFE599"
              emissive="#FFB703"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.07, 0.15, 0.145]}>
            <planeGeometry args={[0.07, 0.08]} />
            <meshStandardMaterial
              color="#FFE599"
              emissive="#FFB703"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* 可愛雪人（身體＋頭＋圍巾＋紅蘿蔔鼻） */}
      {SNOWMEN.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh position={[0, 0.08, 0]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <sphereGeometry args={[0.062, 10, 10]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.056, 0.014, 6, 16]} />
            <meshStandardMaterial color="#DC2626" />
          </mesh>
          <mesh position={[0, 0.2, 0.07]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.012, 0.045, 6]} />
            <meshStandardMaterial color="#FB923C" />
          </mesh>
          <mesh position={[0, 0.275, 0]}>
            <cylinderGeometry args={[0.042, 0.042, 0.06, 10]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        </group>
      ))}

      {/* 村莊人物（溫暖冬裝） */}
      {VILLAGERS.map((v, idx) => (
        <group key={idx} position={v.pos}>
          <mesh position={[0, 0.09, 0]}>
            <coneGeometry args={[0.055, 0.16, 8]} />
            <meshStandardMaterial color={v.coat} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#FDE68A" />
          </mesh>
        </group>
      ))}

      {/* 覆雪小松樹 */}
      {miniTrees.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh position={[0, 0.13, 0]}>
            <coneGeometry args={[0.11, 0.26, 7]} />
            <meshStandardMaterial color="#1B4332" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <coneGeometry args={[0.075, 0.14, 7]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* 溫暖街燈 */}
      {lamps.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.012, 0.015, 0.32, 6]} />
            <meshStandardMaterial color="#334155" metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <sphereGeometry args={[0.036, 8, 8]} />
            <meshStandardMaterial
              color="#FFE599"
              emissive="#F4A261"
              emissiveIntensity={2.6}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
