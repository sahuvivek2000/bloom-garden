import {
  buildStemAndLeaves,
  createPetalGeometry,
  createStamenClusterGeometry,
  mergeGeometries,
} from './petalUtils';

export function buildTulip(spec) {
  const { stemHeight, config } = spec;
  const { stemGeometry, tipPos } = buildStemAndLeaves({
    height: stemHeight,
    curveX: 0.025,
    curveZ: 0.015,
    radiusBottom: 0.016,
    radiusTop: 0.01,
    leafCount: config.leafCount,
    leafStyle: config.leafStyle,
    leafLength: 0.34,
    leafWidth: 0.075,
  });

  const petalParts = [];
  const count = config.petalCount || 6;

  for (let i = 0; i < count; i++) {
    const isInner = i % 2 === 1;
    const angle = (i / count) * Math.PI * 2;
    const p = createPetalGeometry({
      width: 0.115,
      length: 0.22,
      widthSegs: 6,
      lengthSegs: 8,
      shape: 'teardrop',
      cup: 0.048,
      curl: -0.025, // Cupped inward at tip
      arch: 0.035,
      baseBrightness: 0.68,
      tipBrightness: 1.0,
    });

    p.rotateX(-Math.PI * 0.5 + (isInner ? 0.18 : 0.28));
    p.translate(0, 0, isInner ? 0.024 : 0.034);
    p.rotateY(angle);
    petalParts.push(p);
  }

  const centerGeometry = createStamenClusterGeometry({
    count: 6,
    radius: 0.025,
    height: 0.07,
    antherHex: '#431407',
    filamentHex: '#fef08a',
  });

  return {
    stemGeometry,
    petalGeometry: mergeGeometries(petalParts),
    centerGeometry,
    tipPos,
  };
}
