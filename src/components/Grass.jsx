import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { applyWindShader } from '../shaders/wind.glsl';
import { useGardenStore } from '../store/useGardenStore';

const MAX_BLADES = 4200;

const BLADE_COUNTS = {
  high: 4200,
  medium: 2400,
  low: 1100,
};

/**
 * Instanced meadow grass blades swaying in the shared wind field.
 * Blade count adapts automatically to the current quality tier.
 */
export function Grass() {
  const meshRef = useRef();
  const qualityTier = useGardenStore((s) => s.qualityTier);
  const count = BLADE_COUNTS[qualityTier] ?? 2400;

  const { geometry, material, transforms, colors } = useMemo(() => {
    // Tapered, slightly curved grass blade (5 segments)
    const segs = 5;
    const width = 0.028;
    const height = 0.36;
    const positions = [];
    const uvs = [];
    const cols = [];
    const indices = [];

    const baseC = new THREE.Color('#274723');
    const tipC = new THREE.Color('#6ea34a');
    const tmp = new THREE.Color();

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const w = width * (1.0 - t * 0.92);
      const y = t * height;
      const zCurve = t * t * 0.045;

      positions.push(-w * 0.5, y, zCurve, w * 0.5, y, zCurve);
      uvs.push(0, t, 1, t);

      tmp.copy(baseC).lerp(tipC, t);
      cols.push(tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b);
    }

    for (let i = 0; i < segs; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mat = applyWindShader(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.72,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
      {
        maxHeight: height,
        baseHeight: 0.0,
        flutterAmount: 0.015,
        translucency: 0.45,
        cacheKey: 'meadow-grass',
      }
    );

    // Precompute deterministic organic transforms & tints for MAX_BLADES
    const dummy = new THREE.Object3D();
    const matrices = [];
    const instanceColors = [];
    const c1 = new THREE.Color('#84cc16');
    const c2 = new THREE.Color('#4d7c0f');
    const c3 = new THREE.Color('#a3e635');
    const tint = new THREE.Color();

    for (let i = 0; i < MAX_BLADES; i++) {
      // Pseudo-random seeded by index
      const r1 = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const r2 = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1;
      const r3 = ((Math.sin(i * 45.164) * 43758.5453) % 1 + 1) % 1;

      const angle = r1 * Math.PI * 2;
      const radius = Math.sqrt(r2) * 8.2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      dummy.position.set(x, 0, z);
      dummy.rotation.set(0, r3 * Math.PI * 2, 0);
      const s = 0.65 + r1 * 0.75;
      dummy.scale.set(s, s * (0.8 + r2 * 0.5), s);
      dummy.updateMatrix();
      matrices.push(dummy.matrix.clone());

      tint.copy(c2).lerp(r3 > 0.5 ? c1 : c3, r1);
      instanceColors.push(tint.clone());
    }

    return {
      geometry: geo,
      material: mat,
      transforms: matrices,
      colors: instanceColors,
    };
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < count; i++) {
      mesh.setMatrixAt(i, transforms[i]);
      mesh.setColorAt(i, colors[i]);
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count, transforms, colors]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, MAX_BLADES]}
      receiveShadow
      frustumCulled={false}
    />
  );
}
