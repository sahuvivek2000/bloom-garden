import * as THREE from 'three';
import {
  buildStemAndLeaves,
  createPetalGeometry,
  mergeGeometries,
} from './petalUtils';

export function buildBluebell(spec) {
  const { stemHeight, config } = spec;
  const { stemGeometry, tipPos } = buildStemAndLeaves({
    height: stemHeight,
    curveX: 0.11,
    curveZ: 0.02,
    radiusBottom: 0.013,
    radiusTop: 0.007,
    leafCount: config.leafCount,
    leafStyle: config.leafStyle,
    leafLength: 0.25,
    leafWidth: 0.05,
  });

  const petalParts = [];
  const bellCount = config.bellCount || 5;

  for (let b = 0; b < bellCount; b++) {
    const bt = b / (bellCount - 1);
    const localBell = [];
    for (let pIdx = 0; pIdx < 6; pIdx++) {
      const ang = (pIdx / 6) * Math.PI * 2;
      const p = createPetalGeometry({
        width: 0.026,
        length: 0.068,
        widthSegs: 4,
        lengthSegs: 6,
        shape: 'pointed',
        cup: 0.008,
        curl: 0.024, // Flared bell tips
        baseBrightness: 0.72,
        tipBrightness: 1.0,
      });
      p.rotateX(Math.PI * 0.5 + 0.28);
      p.translate(0, 0, 0.012);
      p.rotateY(ang);
      localBell.push(p);
    }
    const bell = mergeGeometries(localBell);
    bell.rotateZ(-0.45);
    bell.translate(
      0.03 + bt * 0.035,
      -0.18 + bt * 0.19,
      (bt - 0.5) * 0.03
    );
    petalParts.push(bell);
  }

  return {
    stemGeometry,
    petalGeometry: mergeGeometries(petalParts),
    centerGeometry: null,
    tipPos,
  };
}
