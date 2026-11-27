import {
  buildStemAndLeaves,
  createPetalGeometry,
  createSeedDiscGeometry,
  mergeGeometries,
} from './petalUtils';

export function buildSunflower(spec) {
  const { stemHeight, config } = spec;
  const { stemGeometry, tipPos } = buildStemAndLeaves({
    height: stemHeight,
    curveX: 0.06,
    curveZ: 0.03,
    radiusBottom: 0.024,
    radiusTop: 0.015,
    leafCount: config.leafCount,
    leafStyle: config.leafStyle,
    leafLength: 0.32,
    leafWidth: 0.14,
  });

  const petalParts = [];
  const count = config.rayPetals || 22;
  const discR = config.discRadius || 0.14;

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const isOuter = i % 2 === 0;
    const p = createPetalGeometry({
      width: 0.068,
      length: 0.21,
      widthSegs: 5,
      lengthSegs: 7,
      shape: 'pointed',
      cup: 0.012,
      curl: 0.028,
      arch: 0.018,
      baseBrightness: 0.72,
      tipBrightness: 1.0,
    });

    p.rotateX(isOuter ? 0.18 : 0.05);
    p.translate(0, isOuter ? -0.005 : 0.004, discR * 0.85);
    p.rotateY(angle);
    petalParts.push(p);
  }

  const petalGeometry = mergeGeometries(petalParts);
  // Tilt sunflower head slightly toward the sun
  petalGeometry.rotateX(0.32);

  const centerGeometry = createSeedDiscGeometry({
    radius: discR,
    seedCount: config.seedCount || 88,
    domeHeight: 0.038,
    innerHex: '#2e1a0d',
    outerHex: '#78350f',
  });
  centerGeometry.rotateX(0.32);

  return {
    stemGeometry,
    petalGeometry,
    centerGeometry,
    tipPos,
  };
}
