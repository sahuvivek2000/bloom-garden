import {
  buildStemAndLeaves,
  createPetalGeometry,
  createSeedDiscGeometry,
  mergeGeometries,
} from './petalUtils';

export function buildDaisy(spec) {
  const { stemHeight, config } = spec;
  const { stemGeometry, tipPos } = buildStemAndLeaves({
    height: stemHeight,
    curveX: -0.04,
    curveZ: 0.03,
    radiusBottom: 0.013,
    radiusTop: 0.008,
    leafCount: config.leafCount,
    leafStyle: config.leafStyle,
    leafLength: 0.19,
    leafWidth: 0.07,
  });

  const petalParts = [];
  const count = config.rayPetals || 20;
  const discR = config.discRadius || 0.075;

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const p = createPetalGeometry({
      width: 0.042,
      length: 0.16,
      widthSegs: 4,
      lengthSegs: 6,
      shape: 'strap',
      cup: 0.008,
      curl: 0.018,
      arch: 0.012,
      baseBrightness: 0.85,
      tipBrightness: 1.0,
    });

    p.rotateX((i % 2) * 0.08 - 0.05);
    p.translate(0, 0, discR * 0.82);
    p.rotateY(angle);
    petalParts.push(p);
  }

  const petalGeometry = mergeGeometries(petalParts);
  petalGeometry.rotateX(0.18);

  const centerGeometry = createSeedDiscGeometry({
    radius: discR,
    seedCount: 44,
    domeHeight: 0.032,
    innerHex: '#eab308',
    outerHex: '#facc15',
  });
  centerGeometry.rotateX(0.18);

  return {
    stemGeometry,
    petalGeometry,
    centerGeometry,
    tipPos,
  };
}
