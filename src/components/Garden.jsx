import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  OrbitControls,
  PerformanceMonitor,
} from '@react-three/drei';
import * as THREE from 'three';
import { useGardenStore } from '../store/useGardenStore';
import { FLOWER_MAP, getFlowerVariant } from '../data/flowers';
import { useWind } from '../hooks/useWind';
import { usePlanting } from '../hooks/usePlanting';
import { Ground } from './Ground';
import { Grass } from './Grass';
import { Pollen } from './Pollen';
import { FlowerInstances } from './FlowerInstances';

const DEFAULT_CAM_POS = new THREE.Vector3(0, 2.4, 5.1);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.48, 0);

function GardenScene({ onReady }) {
  const controlsRef = useRef();
  const gyroOffsetRef = useRef({ x: 0, y: 0 });
  const { camera, scene } = useThree();

  const selectedFlowerId = useGardenStore((s) => s.selectedFlowerId);
  const selectedVariantId = useGardenStore((s) => s.selectedVariantId);
  const plantedFlowers = useGardenStore((s) => s.plantedFlowers);
  const focusedFlowerId = useGardenStore((s) => s.focusedFlowerId);
  const setFocusedFlower = useGardenStore((s) => s.setFocusedFlower);
  const qualityTier = useGardenStore((s) => s.qualityTier);
  const setQualityTier = useGardenStore((s) => s.setQualityTier);
  const gyroEnabled = useGardenStore((s) => s.gyroEnabled);

  const { triggerTouchGust } = useWind();
  const { onGroundPointerDown, onGroundClick, onFlowerTap } = usePlanting();

  // Notify loading screen once scene mounts
  useEffect(() => {
    const id = requestAnimationFrame(() => onReady?.());
    return () => cancelAnimationFrame(id);
  }, [onReady]);

  // Subtle scene tint shifting toward selected flower's palette
  const baseBgColor = useMemo(() => new THREE.Color('#1d2a1f'), []);
  const targetBgColor = useMemo(() => new THREE.Color('#1d2a1f'), []);
  const currentBgColor = useMemo(() => new THREE.Color('#1d2a1f'), []);

  useEffect(() => {
    const variant = getFlowerVariant(selectedFlowerId, selectedVariantId);
    targetBgColor.copy(baseBgColor).lerp(new THREE.Color(variant.hex), 0.14);
  }, [selectedFlowerId, selectedVariantId, baseBgColor, targetBgColor]);

  // Optional gyroscope parallax
  useEffect(() => {
    if (!gyroEnabled) {
      gyroOffsetRef.current = { x: 0, y: 0 };
      return;
    }
    const handleOrientation = (e) => {
      const gamma = THREE.MathUtils.clamp((e.gamma || 0) / 45, -1, 1);
      const beta = THREE.MathUtils.clamp(((e.beta || 45) - 45) / 45, -1, 1);
      gyroOffsetRef.current = { x: gamma * 0.35, y: beta * 0.2 };
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [gyroEnabled]);

  // Camera glide state for Focus Mode
  const glideRef = useRef({
    active: false,
    desiredPos: DEFAULT_CAM_POS.clone(),
    desiredTarget: DEFAULT_TARGET.clone(),
  });
  const prevFocusedRef = useRef(null);

  useEffect(() => {
    if (focusedFlowerId) {
      const f = plantedFlowers.find((item) => item.id === focusedFlowerId);
      if (f) {
        const spec = FLOWER_MAP[f.type];
        const bloomY = (spec?.stemHeight || 1.0) * f.scale * 0.92;
        glideRef.current.desiredTarget.set(f.x, bloomY, f.z);
        glideRef.current.desiredPos.set(f.x + 0.45, bloomY + 0.28, f.z + 0.92);
        glideRef.current.active = true;
      }
    } else if (prevFocusedRef.current) {
      // Exiting focus mode: glide back to overview
      glideRef.current.desiredTarget.copy(DEFAULT_TARGET);
      glideRef.current.desiredPos.copy(DEFAULT_CAM_POS);
      glideRef.current.active = true;
    }
    prevFocusedRef.current = focusedFlowerId;
  }, [focusedFlowerId, plantedFlowers]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // Smoothly shift scene background & fog tint
    currentBgColor.lerp(targetBgColor, dt * 2.0);
    scene.background = currentBgColor;
    if (scene.fog) scene.fog.color.copy(currentBgColor);

    const controls = controlsRef.current;
    if (!controls) return;

    if (glideRef.current.active) {
      const lerpAlpha = 1 - Math.exp(-5.2 * dt);
      camera.position.lerp(glideRef.current.desiredPos, lerpAlpha);
      controls.target.lerp(glideRef.current.desiredTarget, lerpAlpha);
      controls.update();

      if (
        camera.position.distanceTo(glideRef.current.desiredPos) < 0.025 &&
        controls.target.distanceTo(glideRef.current.desiredTarget) < 0.025
      ) {
        if (!focusedFlowerId) {
          glideRef.current.active = false;
        }
      }
    } else if (gyroEnabled) {
      controls.target.x = THREE.MathUtils.lerp(
        controls.target.x,
        DEFAULT_TARGET.x + gyroOffsetRef.current.x,
        dt * 3.0
      );
      controls.target.y = THREE.MathUtils.lerp(
        controls.target.y,
        DEFAULT_TARGET.y + gyroOffsetRef.current.y,
        dt * 3.0
      );
      controls.update();
    }
  });

  const shadowMapSize = qualityTier === 'high' ? 1024 : 512;

  return (
    <>
      <fog attach="fog" args={['#1d2a1f', 7.5, 19]} />

      <PerformanceMonitor
        onDecline={() => {
          setQualityTier(qualityTier === 'high' ? 'medium' : 'low');
        }}
        onIncline={() => {
          setQualityTier(qualityTier === 'low' ? 'medium' : 'high');
        }}
      />

      {/* Golden-hour directional sun + soft sky/ground hemisphere fill */}
      <hemisphereLight args={['#fde68a', '#263824', 0.65]} />
      <directionalLight
        position={[5.5, 6.8, 4.2]}
        intensity={2.4}
        color="#ffe4b5"
        castShadow={qualityTier !== 'low'}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-5.5}
        shadow-camera-right={5.5}
        shadow-camera-top={5.5}
        shadow-camera-bottom={-5.5}
        shadow-bias={-0.0005}
      />
      {/* Warm rim/fill light from opposite side */}
      <directionalLight position={[-4.0, 2.5, -4.5]} intensity={0.65} color="#fed7aa" />

      {/* Offline-safe procedural HDRI lighting */}
      <Environment resolution={64} frames={1}>
        <Lightformer
          form="circle"
          intensity={2.2}
          color="#fef08a"
          position={[5, 6, 4]}
          scale={5}
        />
        <Lightformer
          form="ring"
          intensity={0.9}
          color="#bae6fd"
          position={[0, 8, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={12}
        />
        <Lightformer
          form="rect"
          intensity={0.6}
          color="#365314"
          position={[0, -3, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={16}
        />
      </Environment>

      <Ground
        onPointerDown={onGroundPointerDown}
        onClick={onGroundClick}
        onDragGust={triggerTouchGust}
      />
      <Grass />
      <FlowerInstances
        onFlowerTap={onFlowerTap}
        onDragGust={triggerTouchGust}
      />
      <Pollen />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[DEFAULT_TARGET.x, DEFAULT_TARGET.y, DEFAULT_TARGET.z]}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.65}
        zoomSpeed={0.8}
        minDistance={1.1}
        maxDistance={9.2}
        minPolarAngle={0.22}
        maxPolarAngle={Math.PI * 0.455}
        onStart={() => {
          if (focusedFlowerId) setFocusedFlower(null);
          glideRef.current.active = false;
        }}
      />
    </>
  );
}

export function Garden({ onReady }) {
  return (
    <div className="canvas-container relative h-[100dvh] w-full overflow-hidden">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 2.4, 5.1], fov: 44, near: 0.1, far: 45 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        onPointerMissed={() => {
          const state = useGardenStore.getState();
          if (state.focusedFlowerId) state.setFocusedFlower(null);
        }}
      >
        <Suspense fallback={null}>
          <GardenScene onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  );
}
