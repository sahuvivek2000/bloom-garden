import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FLOWERS, getFlowerVariant } from '../data/flowers';
import { getFlowerAssets } from '../flowers';
import { useGardenStore } from '../store/useGardenStore';
import { useLongPress } from '../hooks/useLongPress';

const MAX_PER_TYPE = 150;
const GROW_DURATION_MS = 1250;
const UP = new THREE.Vector3(0, 1, 0);

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function FlowerTypeGroup({ flowerId, instances, onFlowerTap, onDragGust }) {
  const stemRef = useRef();
  const petalRef = useRef();
  const centerRef = useRef();
  const lastDragRef = useRef(null);

  const removeFlower = useGardenStore((s) => s.removeFlower);
  const qualityTier = useGardenStore((s) => s.qualityTier);

  const assets = useMemo(() => getFlowerAssets(flowerId), [flowerId]);

  const longPress = useLongPress((id) => {
    if (navigator.vibrate) navigator.vibrate(25);
    removeFlower(id);
  });

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpTip = useMemo(() => new THREE.Vector3(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const activeInstances = useMemo(
    () => instances.slice(0, MAX_PER_TYPE),
    [instances]
  );

  // Sync static transforms & colors whenever the list changes
  useEffect(() => {
    const stemMesh = stemRef.current;
    const petalMesh = petalRef.current;
    const centerMesh = centerRef.current;
    if (!stemMesh || !petalMesh) return;

    const count = activeInstances.length;
    const now = performance.now();

    for (let i = 0; i < count; i++) {
      const f = activeInstances[i];
      const isGrowing = f.plantedAt > 0 && now - f.plantedAt < GROW_DURATION_MS;
      const stemGrow = isGrowing ? 0.04 : 1.0;
      const budOpen = isGrowing ? 0.12 : 1.0;

      // Stem instance
      dummy.position.set(f.x, 0, f.z);
      dummy.rotation.set(0, f.rotation, 0);
      dummy.scale.set(f.scale, f.scale * stemGrow, f.scale);
      dummy.updateMatrix();
      stemMesh.setMatrixAt(i, dummy.matrix);

      // Bloom tip position rotated into world space
      tmpTip.copy(assets.tipPos).applyAxisAngle(UP, f.rotation);
      dummy.position.set(
        f.x + tmpTip.x * f.scale,
        tmpTip.y * f.scale * stemGrow,
        f.z + tmpTip.z * f.scale
      );
      dummy.rotation.set(0, f.rotation, 0);
      dummy.scale.setScalar(f.scale * budOpen);
      dummy.updateMatrix();
      petalMesh.setMatrixAt(i, dummy.matrix);
      if (centerMesh) centerMesh.setMatrixAt(i, dummy.matrix);

      // Per-instance variant color + subtle organic variation
      const variant = getFlowerVariant(flowerId, f.variantId);
      tmpColor.set(variant.hex);
      const hsl = {};
      tmpColor.getHSL(hsl);
      const jitter = (f.seed - 0.5) * 0.08;
      tmpColor.setHSL(
        (hsl.h + jitter * 0.25 + 1) % 1,
        Math.min(1, Math.max(0, hsl.s + jitter * 0.4)),
        Math.min(0.95, Math.max(0.15, hsl.l + jitter * 0.5))
      );
      petalMesh.setColorAt(i, tmpColor);
    }

    stemMesh.count = count;
    petalMesh.count = count;
    stemMesh.instanceMatrix.needsUpdate = true;
    petalMesh.instanceMatrix.needsUpdate = true;
    if (petalMesh.instanceColor) petalMesh.instanceColor.needsUpdate = true;

    if (centerMesh) {
      centerMesh.count = count;
      centerMesh.instanceMatrix.needsUpdate = true;
    }
  }, [activeInstances, assets, dummy, flowerId, tmpColor, tmpTip]);

  // Animate grow-from-seed only for actively growing instances
  useFrame(() => {
    const stemMesh = stemRef.current;
    const petalMesh = petalRef.current;
    const centerMesh = centerRef.current;
    if (!stemMesh || !petalMesh || activeInstances.length === 0) return;

    const now = performance.now();
    let anyUpdated = false;

    for (let i = 0; i < activeInstances.length; i++) {
      const f = activeInstances[i];
      if (!f.plantedAt || f.plantedAt === 0) continue;

      const elapsed = now - f.plantedAt;
      if (elapsed > GROW_DURATION_MS + 60) continue;

      anyUpdated = true;

      if (elapsed <= 0) {
        // Waiting for staggered wave
        dummy.position.set(f.x, -0.5, f.z);
        dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
        stemMesh.setMatrixAt(i, dummy.matrix);
        petalMesh.setMatrixAt(i, dummy.matrix);
        if (centerMesh) centerMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }

      const stemT = Math.min(1, elapsed / 750);
      const stemGrow = 0.04 + 0.96 * easeOutCubic(stemT);

      const budT = Math.max(0, Math.min(1, (elapsed - 320) / 880));
      const budOpen = 0.12 + 0.88 * easeOutBack(budT);

      dummy.position.set(f.x, 0, f.z);
      dummy.rotation.set(0, f.rotation, 0);
      dummy.scale.set(f.scale, f.scale * stemGrow, f.scale);
      dummy.updateMatrix();
      stemMesh.setMatrixAt(i, dummy.matrix);

      tmpTip.copy(assets.tipPos).applyAxisAngle(UP, f.rotation);
      dummy.position.set(
        f.x + tmpTip.x * f.scale,
        tmpTip.y * f.scale * stemGrow,
        f.z + tmpTip.z * f.scale
      );
      dummy.rotation.set(0, f.rotation, 0);
      dummy.scale.setScalar(f.scale * budOpen);
      dummy.updateMatrix();
      petalMesh.setMatrixAt(i, dummy.matrix);
      if (centerMesh) centerMesh.setMatrixAt(i, dummy.matrix);
    }

    if (anyUpdated) {
      stemMesh.instanceMatrix.needsUpdate = true;
      petalMesh.instanceMatrix.needsUpdate = true;
      if (centerMesh) centerMesh.instanceMatrix.needsUpdate = true;
    }
  });

  const handlePointerDown = (e) => {
    e.stopPropagation();
    lastDragRef.current = e.point.clone();
    const f = activeInstances[e.instanceId];
    if (f) longPress.start(e.clientX, e.clientY, f.id);
  };

  const handlePointerMove = (e) => {
    longPress.move(e.clientX, e.clientY);
    if (lastDragRef.current) {
      const dx = e.point.x - lastDragRef.current.x;
      const dz = e.point.z - lastDragRef.current.z;
      if (Math.hypot(dx, dz) > 0.05) {
        onDragGust?.(e.point, dx, dz, 1.15);
        lastDragRef.current.copy(e.point);
      }
    }
  };

  const handlePointerUp = () => {
    longPress.cancel();
    lastDragRef.current = null;
  };

  const handleClick = (e) => {
    e.stopPropagation();
    if (longPress.wasTriggered()) return;
    const f = activeInstances[e.instanceId];
    if (f) onFlowerTap?.(f.id);
  };

  const castShadow = qualityTier !== 'low';

  if (activeInstances.length === 0) return null;

  return (
    <group>
      <instancedMesh
        ref={stemRef}
        args={[assets.stemGeometry, assets.stemMaterial, MAX_PER_TYPE]}
        castShadow={castShadow}
        receiveShadow
        frustumCulled={false}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerOut={handlePointerUp}
        onClick={handleClick}
      />
      <instancedMesh
        ref={petalRef}
        args={[assets.petalGeometry, assets.petalMaterial, MAX_PER_TYPE]}
        castShadow={castShadow}
        receiveShadow
        frustumCulled={false}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerOut={handlePointerUp}
        onClick={handleClick}
      />
      {assets.centerGeometry && assets.centerMaterial && (
        <instancedMesh
          ref={centerRef}
          args={[assets.centerGeometry, assets.centerMaterial, MAX_PER_TYPE]}
          castShadow={castShadow}
          frustumCulled={false}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerOut={handlePointerUp}
          onClick={handleClick}
        />
      )}
    </group>
  );
}

export function FlowerInstances({ onFlowerTap, onDragGust }) {
  const plantedFlowers = useGardenStore((s) => s.plantedFlowers);

  const grouped = useMemo(() => {
    const map = {};
    for (const spec of FLOWERS) {
      map[spec.id] = [];
    }
    for (const f of plantedFlowers) {
      if (map[f.type]) {
        map[f.type].push(f);
      }
    }
    return map;
  }, [plantedFlowers]);

  return (
    <group>
      {FLOWERS.map((spec) => (
        <FlowerTypeGroup
          key={spec.id}
          flowerId={spec.id}
          instances={grouped[spec.id]}
          onFlowerTap={onFlowerTap}
          onDragGust={onDragGust}
        />
      ))}
    </group>
  );
}
