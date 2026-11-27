import * as THREE from 'three';
import {
  buildStemAndLeaves,
  mergeGeometries,
} from './petalUtils';

export function buildLavender(spec) {
  const { stemHeight, config } = spec;
  const { stemGeometry, tipPos } = buildStemAndLeaves({
    height: stemHeight,
    curveX: 0.05,
    curveZ: 0.02,
    radiusBottom: 0.012,
    radiusTop: 0.006,
    leafCount: config.leafCount,
    leafStyle: config.leafStyle,
    leafLength: 0.24,
    leafWidth: 0.045,
  });

  const floretParts = [];
  const whorls = config.whorls || 10;
  const perWhorl = config.floretsPerWhorl || 6;
  const spikeHeight = 0.28;

  for (let w = 0; w < whorls; w++) {
    const wt = w / (whorls - 1);
    const y = -spikeHeight * 0.72 + wt * spikeHeight;
    const ringRadius = 0.028 * (1.0 - wt * 0.45);

    for (let f = 0; f < perWhorl; f++) {
      const angle = (f / perWhorl) * Math.PI * 2 + w * 0.55;
      const bud = new THREE.SphereGeometry(0.016 * (1.0 - wt * 0.22), 5, 5);
      bud.scale(0.85, 1.35, 0.85);

      const pos = bud.attributes.position;
      const col = new Float32Array(pos.count * 3);
      const b = 0.65 + wt * 0.35;
      for (let k = 0; k < pos.count; k++) {
        col[k * 3] = b;
        col[k * 3 + 1] = b * 0.95;
        col[k * 3 + 2] = 1.0;
      }
      bud.setAttribute('color', new THREE.BufferAttribute(col, 3));

      bud.rotateZ(0.45);
      bud.rotateY(angle);
      bud.translate(
        Math.cos(angle) * ringRadius,
        y,
        Math.sin(angle) * ringRadius
      );
      floretParts.push(bud);
    }
  }

  return {
    stemGeometry,
    petalGeometry: mergeGeometries(floretParts),
    centerGeometry: null,
    tipPos,
  };
}
