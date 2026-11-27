import * as THREE from 'three';
import {
  buildStemAndLeaves,
  createPetalGeometry,
  mergeGeometries,
} from './petalUtils';

export function buildRose(spec) {
  const { stemHeight, config } = spec;
  const { stemGeometry, tipPos } = buildStemAndLeaves({
    height: stemHeight,
    curveX: 0.04,
    curveZ: 0.02,
    leafCount: config.leafCount,
    leafStyle: config.leafStyle,
    leafLength: 0.21,
    leafWidth: 0.085,
  });

  const petalParts = [];
  const layers = config.petalsPerLayer || [5, 7, 9, 11];
  const goldenAngle = 2.39996323;

  layers.forEach((count, layerIdx) => {
    const t = layerIdx / (layers.length - 1);
    const radius = 0.015 + t * 0.055;
    const width = 0.065 + t * 0.065;
    const length = 0.095 + t * 0.075;
    const tiltOut = 0.22 + t * 0.85; // Inner petals upright, outer unfurl

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + layerIdx * goldenAngle * 0.5;
      const p = createPetalGeometry({
        width,
        length,
        widthSegs: 6,
        lengthSegs: 8,
        shape: 'heart',
        cup: 0.028 * (1.0 - t * 0.3),
        curl: 0.015 + t * 0.042,
        arch: 0.022,
        baseBrightness: 0.58 + t * 0.12,
        tipBrightness: 1.0,
      });

      // Stand petal upright then tilt outward
      p.rotateX(-Math.PI * 0.5 + tiltOut);
      p.translate(0, layerIdx * 0.004, radius);
      p.rotateY(angle);
      petalParts.push(p);
    }
  });

  // Small green calyx under the bloom
  const calyx = new THREE.ConeGeometry(0.042, 0.05, 6);
  calyx.rotateX(Math.PI);
  calyx.translate(0, -0.022, 0);
  const col = new Float32Array(calyx.attributes.position.count * 3);
  const c = new THREE.Color('#3b6434');
  for (let i = 0; i < calyx.attributes.position.count; i++) {
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  calyx.setAttribute('color', new THREE.BufferAttribute(col, 3));

  return {
    stemGeometry,
    petalGeometry: mergeGeometries(petalParts),
    centerGeometry: calyx,
    tipPos,
  };
}
