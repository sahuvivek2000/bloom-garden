import { useEffect, useRef, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGardenStore } from '../store/useGardenStore';
import { sharedWindUniforms } from '../shaders/wind.glsl';

const WIND_PRESETS = {
  calm: 0.22,
  gentle: 0.58,
  windy: 1.15,
};

/**
 * Drives the shared wind uniforms every frame:
 * - Smoothly interpolates wind strength between calm / gentle / windy
 * - Generates occasional natural gusts every ~6-11 seconds
 * - Simulates damped spring-back oscillation for touch/drag local gusts
 * - Respects `prefers-reduced-motion`
 */
export function useWind() {
  const windLevel = useGardenStore((s) => s.windLevel);

  // Gust envelope state
  const gustState = useRef({
    nextGustAt: 3.5,
    gustStart: -10,
    gustDuration: 2.8,
    gustPeak: 0.5,
  });

  // Damped harmonic oscillator for touch-drag spring-back
  const springState = useRef({
    position: 0,
    velocity: 0,
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      sharedWindUniforms.uReducedMotion.value = mq.matches ? 1.0 : 0.0;
    };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const triggerTouchGust = useCallback((worldPoint, dirX, dirZ, strength = 1.0) => {
    sharedWindUniforms.uTouchPos.value.copy(worldPoint);
    const len = Math.hypot(dirX, dirZ);
    if (len > 0.001) {
      sharedWindUniforms.uTouchDir.value.set(dirX / len, dirZ / len);
    }
    springState.current.position = Math.min(1.35, Math.max(-1.35, strength));
    springState.current.velocity = 0.0;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    sharedWindUniforms.uTime.value = elapsed;

    // Smoothly approach target wind strength
    const targetStrength = WIND_PRESETS[windLevel] ?? WIND_PRESETS.gentle;
    sharedWindUniforms.uWindStrength.value +=
      (targetStrength - sharedWindUniforms.uWindStrength.value) * Math.min(1, dt * 3.0);

    // Slowly meandering wind direction
    const dirAngle = 0.52 + Math.sin(elapsed * 0.08) * 0.35;
    sharedWindUniforms.uWindDirection.value.set(Math.cos(dirAngle), Math.sin(dirAngle));

    // Occasional gusts ramping up and down every few seconds
    const g = gustState.current;
    if (elapsed > g.nextGustAt) {
      g.gustStart = elapsed;
      g.gustDuration = 2.4 + Math.random() * 1.8;
      g.gustPeak = (0.35 + Math.random() * 0.55) * (windLevel === 'calm' ? 0.45 : 1.0);
      g.nextGustAt = elapsed + g.gustDuration + 4.5 + Math.random() * 5.0;
    }

    let gust = 0;
    const gustAge = elapsed - g.gustStart;
    if (gustAge >= 0 && gustAge <= g.gustDuration) {
      // Smooth bell curve: sin^2(pi * t / duration)
      const phase = Math.sin((Math.PI * gustAge) / g.gustDuration);
      gust = phase * phase * g.gustPeak;
    }
    sharedWindUniforms.uGustStrength.value = gust;

    // Damped spring-back for touch-drag local gust:
    // F = -k * x - c * v  (underdamped so flowers sway & rebound naturally)
    const sp = springState.current;
    if (Math.abs(sp.position) > 0.0005 || Math.abs(sp.velocity) > 0.0005) {
      const stiffness = 26.0;
      const damping = 3.8;
      const accel = -stiffness * sp.position - damping * sp.velocity;
      sp.velocity += accel * dt;
      sp.position += sp.velocity * dt;
      sharedWindUniforms.uTouchStrength.value = sp.position;
    } else {
      sp.position = 0;
      sp.velocity = 0;
      sharedWindUniforms.uTouchStrength.value = 0;
    }
  });

  return { triggerTouchGust };
}
