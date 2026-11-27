import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGardenStore } from '../store/useGardenStore';
import { sharedWindUniforms } from '../shaders/wind.glsl';

const PARTICLE_COUNTS = {
  high: 140,
  medium: 80,
  low: 35,
};

/**
 * Floating golden-hour pollen motes drifting gently through the breeze.
 */
export function Pollen() {
  const pointsRef = useRef();
  const qualityTier = useGardenStore((s) => s.qualityTier);
  const count = PARTICLE_COUNTS[qualityTier] ?? 80;

  const { positions, phases, spriteTexture } = useMemo(() => {
    const max = PARTICLE_COUNTS.high;
    const pos = new Float32Array(max * 3);
    const ph = new Float32Array(max);

    for (let i = 0; i < max; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 9.0;
      pos[i * 3 + 1] = 0.25 + Math.random() * 2.4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 9.0;
      ph[i] = Math.random() * Math.PI * 2;
    }

    // Soft circular glow sprite
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255, 248, 214, 1)');
    grad.addColorStop(0.4, 'rgba(253, 224, 130, 0.55)');
    grad.addColorStop(1, 'rgba(253, 224, 130, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
    const tex = new THREE.CanvasTexture(canvas);

    return { positions: pos, phases: ph, spriteTexture: tex };
  }, []);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const dt = Math.min(delta, 0.05);
    const attr = pts.geometry.attributes.position;
    const t = state.clock.elapsedTime;
    const wind = sharedWindUniforms.uWindStrength.value;
    const dir = sharedWindUniforms.uWindDirection.value;
    const reduced = sharedWindUniforms.uReducedMotion.value > 0.5;
    const speed = reduced ? 0.04 : 0.16 + wind * 0.22;

    for (let i = 0; i < count; i++) {
      let x = attr.getX(i) + dir.x * speed * dt;
      let y = attr.getY(i) + Math.sin(t * 0.9 + phases[i]) * 0.08 * dt;
      let z = attr.getZ(i) + dir.y * speed * dt;

      if (x > 4.5) x = -4.5;
      if (x < -4.5) x = 4.5;
      if (z > 4.5) z = -4.5;
      if (z < -4.5) z = 4.5;
      if (y < 0.2) y = 0.2;
      if (y > 2.8) y = 2.8;

      attr.setXYZ(i, x, y, z);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        map={spriteTexture}
        size={0.075}
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color="#fef3c7"
      />
    </points>
  );
}
