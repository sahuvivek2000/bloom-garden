/**
 * Shared Wind & Botanical Translucency Shader
 * ------------------------------------------
 * Injects organic wind sway, traveling gusts, petal-tip flutter,
 * touch-drag local gusts with damped spring-back, and subtle backlit
 * petal translucency into Three.js MeshStandardMaterial / MeshPhysicalMaterial
 * via `onBeforeCompile`.
 */

import * as THREE from 'three';

/**
 * Shared reactive wind uniforms updated every frame in `useWind`.
 * Passing the same object references to all materials ensures every
 * flower part, grass blade, and pollen particle shares the exact same wind field.
 */
export const sharedWindUniforms = {
  uTime: { value: 0 },
  uWindStrength: { value: 0.55 },       // Base breeze amplitude (calm/gentle/windy)
  uWindDirection: { value: new THREE.Vector2(0.85, 0.52).normalize() },
  uGustStrength: { value: 0.0 },        // Periodic sweeping gust envelope [0..1]
  uTouchPos: { value: new THREE.Vector3(999, 0, 999) },
  uTouchDir: { value: new THREE.Vector2(0, 0) },
  uTouchStrength: { value: 0.0 },       // Damped spring-back oscillation [-1..1]
  uTouchRadius: { value: 1.8 },
  uReducedMotion: { value: 0.0 },       // 1.0 when prefers-reduced-motion is active
  uSunDir: { value: new THREE.Vector3(0.55, 0.65, 0.45).normalize() },
};

const WIND_VERTEX_PARS = /* glsl */ `
uniform float uTime;
uniform float uWindStrength;
uniform vec2 uWindDirection;
uniform float uGustStrength;
uniform vec3 uTouchPos;
uniform vec2 uTouchDir;
uniform float uTouchStrength;
uniform float uTouchRadius;
uniform float uReducedMotion;
uniform float uMaxHeight;
uniform float uBaseHeight;
uniform float uFlutterAmount;

// Fast 2D hash for procedural value noise
float windHash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Smooth 2D value noise with cubic Hermite interpolation
float windNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = windHash(i);
  float b = windHash(i + vec2(1.0, 0.0));
  float c = windHash(i + vec2(0.0, 1.0));
  float d = windHash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Two-octave fractional Brownian motion (fBm) for organic turbulence:
// Octave 1 captures broad sweeping air currents;
// Octave 2 (2.1x frequency, 0.45x amplitude) adds fine eddies.
float windFbm(vec2 p) {
  float v = 0.0;
  v += 0.68 * windNoise(p);
  v += 0.32 * windNoise(p * 2.13 + vec2(17.1, 31.7));
  return v * 2.0 - 1.0; // Remap to [-1, 1]
}
`;

const WIND_VERTEX_TRANSFORM = /* glsl */ `
#include <begin_vertex>

// 1. Extract per-instance world origin so each flower/blade has a unique phase
vec3 instanceOrigin = vec3(0.0);
#ifdef USE_INSTANCING
  instanceOrigin = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
#endif

// Deterministic per-instance phase offset in [0, 6.283] so neighbors never sync
float instancePhase = windHash(instanceOrigin.xz * 3.71) * 6.2831853;

// 2. Normalized height along the stem:
//    0.0 at soil base (fixed), 1.0 at bloom tip (maximum sway).
//    Power curve (h^1.65) keeps the root anchored while bending the mid-stem.
float effectiveY = transformed.y + uBaseHeight;
float hNorm = clamp(effectiveY / max(uMaxHeight, 0.001), 0.0, 1.0);
float bendWeight = pow(hNorm, 1.65);

// Scale motion down dramatically if user prefers reduced motion
float motionScale = mix(1.0, 0.14, uReducedMotion);

// 3. Layered wind field traveling along uWindDirection
//    - Primary wave: slow, wide-wavelength sway
//    - Gust wave: traveling front modulated by uGustStrength
float t = uTime * (0.85 + 0.35 * uWindStrength);
vec2 samplePos = instanceOrigin.xz * 0.28 - uWindDirection * t;
float primaryNoise = windFbm(samplePos);

// Traveling gust band moving faster across the garden
float gustWave = windNoise(instanceOrigin.xz * 0.16 - uWindDirection * (uTime * 1.65));
float totalWind = uWindStrength * (0.55 + 0.65 * primaryNoise)
                + uGustStrength * (0.45 + 0.75 * gustWave);

// Lean forward in wind direction + gentle figure-eight cross-sway
vec2 perpDir = vec2(-uWindDirection.y, uWindDirection.x);
float swayPrimary = sin(t * 1.45 + instancePhase + primaryNoise * 1.6) * 0.45 + 0.55;
float swayCross = sin(t * 2.1 + instancePhase * 1.37) * 0.28;

vec2 windDisp = (uWindDirection * totalWind * swayPrimary + perpDir * totalWind * swayCross) * 0.22;

// 4. High-frequency flutter at petal & leaf tips
//    Uses radial distance from stem axis + height to flutter outer edges
float radialDist = length(transformed.xz);
float tipMask = smoothstep(0.03, 0.22, radialDist) * smoothstep(0.25, 0.9, hNorm);
float flutter = sin(uTime * 6.2 + instancePhase * 2.3 + transformed.x * 18.0 + transformed.z * 18.0)
              * uFlutterAmount * (0.35 + totalWind) * tipMask;

// 5. Touch / drag local gust with damped spring-back
//    Pushes vertices within uTouchRadius along drag direction + radial burst
vec2 toFlower = instanceOrigin.xz - uTouchPos.xz;
float distToTouch = length(toFlower);
float touchMask = 1.0 - smoothstep(0.0, uTouchRadius, distToTouch);
vec2 radialPush = distToTouch > 0.001 ? normalize(toFlower) : vec2(0.0);
vec2 touchVec = normalize(uTouchDir + radialPush * 0.45 + vec2(0.0001));
vec2 touchDisp = touchVec * uTouchStrength * touchMask * 0.48;

// Combine horizontal displacements weighted by stem bend curve
vec2 totalHoriz = (windDisp + touchDisp) * bendWeight * motionScale;
transformed.xz += totalHoriz;
transformed.y += flutter * motionScale;

// 6. Arc-length preservation:
//    As a stem bends horizontally by |d|, its tip drops slightly by ~0.5 * |d|^2 / L
//    so stems arc gracefully instead of stretching vertically.
float dispSq = dot(totalHoriz, totalHoriz);
transformed.y -= 0.45 * dispSq / max(uMaxHeight, 0.25);
`;

const TRANSLUCENCY_FRAGMENT_PARS = /* glsl */ `
uniform vec3 uSunDir;
uniform float uTranslucency;
`;

const TRANSLUCENCY_FRAGMENT_LIGHT = /* glsl */ `
#include <dithering_fragment>
// Subsurface-like warm golden-hour backlight on thin petals & leaves
if (uTranslucency > 0.01) {
  vec3 viewDirW = normalize(vViewPosition);
  float backLight = pow(clamp(dot(viewDirW, -uSunDir), 0.0, 1.0), 2.5);
  float rimLight = pow(1.0 - abs(dot(normal, viewDirW)), 2.0);
  vec3 warmGlow = vec3(1.0, 0.88, 0.68) * (backLight * 0.32 + rimLight * 0.12) * uTranslucency;
  gl_FragColor.rgb += warmGlow * diffuseColor.rgb;
}
`;

/**
 * Patches a Three.js material with the shared wind vertex shader and optional
 * petal/leaf backlight translucency.
 *
 * @param {THREE.Material} material
 * @param {object} options
 * @param {number} [options.maxHeight=1.0] - Reference height for stem bend normalization
 * @param {number} [options.flutterAmount=0.018] - Amplitude of high-frequency tip flutter
 * @param {number} [options.translucency=0.0] - Backlight subsurface glow intensity [0..1]
 * @param {string} [options.cacheKey='wind'] - Unique shader program cache key suffix
 */
export function applyWindShader(
  material,
  {
    maxHeight = 1.0,
    baseHeight = 0.0,
    flutterAmount = 0.018,
    translucency = 0.0,
    cacheKey = 'wind',
  } = {}
) {
  material.customProgramCacheKey = () => `bloom-wind-${cacheKey}-${translucency > 0 ? 't' : 'o'}`;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = sharedWindUniforms.uTime;
    shader.uniforms.uWindStrength = sharedWindUniforms.uWindStrength;
    shader.uniforms.uWindDirection = sharedWindUniforms.uWindDirection;
    shader.uniforms.uGustStrength = sharedWindUniforms.uGustStrength;
    shader.uniforms.uTouchPos = sharedWindUniforms.uTouchPos;
    shader.uniforms.uTouchDir = sharedWindUniforms.uTouchDir;
    shader.uniforms.uTouchStrength = sharedWindUniforms.uTouchStrength;
    shader.uniforms.uTouchRadius = sharedWindUniforms.uTouchRadius;
    shader.uniforms.uReducedMotion = sharedWindUniforms.uReducedMotion;
    shader.uniforms.uSunDir = sharedWindUniforms.uSunDir;
    shader.uniforms.uMaxHeight = { value: maxHeight };
    shader.uniforms.uBaseHeight = { value: baseHeight };
    shader.uniforms.uFlutterAmount = { value: flutterAmount };
    shader.uniforms.uTranslucency = { value: translucency };

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${WIND_VERTEX_PARS}`)
      .replace('#include <begin_vertex>', WIND_VERTEX_TRANSFORM);

    if (translucency > 0) {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${TRANSLUCENCY_FRAGMENT_PARS}`)
        .replace('#include <dithering_fragment>', TRANSLUCENCY_FRAGMENT_LIGHT);
    }
  };

  material.needsUpdate = true;
  return material;
}
