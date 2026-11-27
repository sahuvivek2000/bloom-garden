import { useRef, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Circular meadow ground plane with organic color variation and
 * subtle outer rim undulation. Handles tap-to-plant and drag-for-gust.
 */
export function Ground({ onPointerDown, onClick, onDragGust }) {
  const lastPointRef = useRef(null);

  const geometry = useMemo(() => {
    const geo = new THREE.CircleGeometry(18, 64);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const centerC = new THREE.Color('#2a4224');
    const midC = new THREE.Color('#23381f');
    const edgeC = new THREE.Color('#182617');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);

      // Gentle outer meadow undulation beyond the central planting bed
      if (r > 5.0) {
        const swell = Math.sin(x * 0.4) * Math.cos(z * 0.4) * 0.25 * Math.min(1, (r - 5.0) / 6.0);
        pos.setY(i, swell);
      }

      if (r < 4.5) {
        tmp.copy(centerC).lerp(midC, r / 4.5);
      } else {
        tmp.copy(midC).lerp(edgeC, Math.min(1, (r - 4.5) / 10.0));
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh
      geometry={geometry}
      receiveShadow
      onPointerDown={(e) => {
        lastPointRef.current = e.point.clone();
        onPointerDown?.(e);
      }}
      onPointerMove={(e) => {
        if (!lastPointRef.current) {
          lastPointRef.current = e.point.clone();
          return;
        }
        const dx = e.point.x - lastPointRef.current.x;
        const dz = e.point.z - lastPointRef.current.z;
        if (Math.hypot(dx, dz) > 0.06) {
          onDragGust?.(e.point, dx, dz, 0.85);
          lastPointRef.current.copy(e.point);
        }
      }}
      onClick={onClick}
    >
      <meshStandardMaterial
        vertexColors
        roughness={0.95}
        metalness={0.0}
      />
    </mesh>
  );
}
