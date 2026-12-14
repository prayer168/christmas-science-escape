import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SnowShaderParticlesProps {
  count: number;
  shakeImpulseRef: React.MutableRefObject<number>;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uShake;
  uniform float uRadius;
  attribute float aSpeed;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float fall = mod(uTime * aSpeed + aPhase * 4.0, 2.75);
    p.y = 1.85 - fall;

    // 搖晃時產生螺旋飄雪擾動
    float swirl = uShake * 1.4;
    p.x += sin(uTime * 1.2 + aPhase * 6.2831) * (0.12 + swirl * 0.22);
    p.z += cos(uTime * 1.1 + aPhase * 6.2831) * (0.12 + swirl * 0.22);
    p.y += sin(uTime * 5.0 + aPhase * 12.0) * swirl * 0.35;

    // 嚴格將雪花限制在玻璃球罩半徑內
    vec3 centerOffset = vec3(0.0, 0.25, 0.0);
    vec3 rel = p - centerOffset;
    float dist = length(rel);
    if (dist > uRadius) {
      rel = normalize(rel) * (uRadius - 0.04);
      p = rel + centerOffset;
    }

    // 接近雪地底部時柔和淡出
    vAlpha = smoothstep(-0.82, -0.45, p.y) * 0.9;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp((24.0 / -mvPosition.z) * (0.75 + 0.5 * fract(aPhase * 7.1)), 2.0, 7.5);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.1, d);
    gl_FragColor = vec4(0.96, 0.99, 1.0, soft * vAlpha);
  }
`;

export function SnowShaderParticles({ count, shakeImpulseRef }: SnowShaderParticlesProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // 在球體內部均勻分布初始雪花座標
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2 * Math.PI;
      const phi = Math.acos(2 * v - 1);
      const r = Math.cbrt(Math.random()) * 1.9;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) + 0.25;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      speeds[i] = 0.22 + Math.random() * 0.28;
      phases[i] = Math.random();
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uShake: { value: 0 },
      uRadius: { value: 1.98 },
    }),
    []
  );

  useFrame(({ clock }, delta) => {
    shakeImpulseRef.current = Math.max(0, shakeImpulseRef.current - delta * 0.65);
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime();
      matRef.current.uniforms.uShake.value = shakeImpulseRef.current;
    }
  });

  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={matRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  );
}
