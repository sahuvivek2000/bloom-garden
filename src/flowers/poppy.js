import * as THREE from 'three';
import {
  buildStemAndLeaves,
  createPetalGeometry,
  createStamenClusterGeometry,
  mergeGeometries,
} from './petalUtils';

export function buildPoppy(spec) {
  const { stemHeight, config } = spec;
  const { stemGeometry, tipPos } = buildStemAndLeaves({
    height: stemHeight,
    curveX: -0.05,
    curveZ: 0.04,
    radiusBottom: 0.014,
    radiusTop: 0.008,
    leafCount: config.leafCount,
    leafStyle: config.leafStyle,
    leafLength: 0.22,
    leafWidth: 0.08,
  });

  const petalParts = [];
  const count = config.petalCount || 4;

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + 0.3;
    const p = createPetalGeometry({
      width: 0.16,
      length: 0.17,
      widthSegs: 8,
      lengthSegs: 8,
      shape: 'ruffled',
      cup: 0.045,
      curl: -0.015,
      arch: 0.025,
      baseBrightness: 0.35, // Deep dark blotch at poppy petal base
      tipBrightness: 1.0,
    });

    p.rotateX(-Math.PI * 0.32 + (i % 2) * 0.08);
    p.translate(0, 0, 0.018);
    p.rotateY(angle);
    petalParts.push(p);
  }

  // Dark central seed pod + ring of dark stamens
  const pod = new THREE.SphereGeometry(0.032, 8, 6);
  pod.scale(1, 0.85, 1);
  pod.translate(0, 0.022, 0);
  const col = new Float32Array(pod.attributes.position.count * 3);
  const c = new THREE.Color('#27272a');
  for (let i = 0; i < pod.attributes.position.count; i++) {
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  pod.setAttribute('color', new THREE.BufferAttribute(col, 3));

  const stamens = createStamenClusterGeometry({
    count: 14,
    radius: 0.048,
    height: 0.045,
    antherHex: '#18181b',
    filamentHex: '#52525b',
  });

  return {
    stemGeometry,
    petalGeometry: mergeGeometries(petalParts),
    centerGeometry: mergeGeometries([pod, stamens]),
    tipPos,
  };
}
