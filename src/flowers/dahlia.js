import {
  buildStemAndLeaves,
  createPetalGeometry,
  mergeGeometries,
} from './petalUtils';

export function buildDahlia(spec) {
  const { stemHeight, config } = spec;
  const { stemGeometry, tipPos } = buildStemAndLeaves({
    height: stemHeight,
    curveX: -0.03,
    curveZ: -0.02,
    radiusBottom: 0.018,
    radiusTop: 0.011,
    leafCount: config.leafCount,
    leafStyle: config.leafStyle,
    leafLength: 0.22,
    leafWidth: 0.09,
  });

  const petalParts = [];
  const layers = config.petalsPerLayer || [14, 12, 9, 6];

  layers.forEach((count, layerIdx) => {
    const t = layerIdx / (layers.length - 1);
    const radius = 0.045 * (1.0 - t * 0.65);
    const yOffset = t * 0.042;
    const tilt = 0.12 - t * 0.85;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + layerIdx * 0.35;
      const p = createPetalGeometry({
        width: 0.046 * (1.0 - t * 0.28),
        length: 0.115 * (1.0 - t * 0.35),
        widthSegs: 5,
        lengthSegs: 6,
        shape: 'quill',
        cup: 0.028,
        curl: -0.01,
        arch: 0.018,
        baseBrightness: 0.6,
        tipBrightness: 1.0,
      });

      p.rotateX(tilt);
      p.translate(0, yOffset, radius);
      p.rotateY(angle);
      petalParts.push(p);
    }
  });

  return {
    stemGeometry,
    petalGeometry: mergeGeometries(petalParts),
    centerGeometry: null,
    tipPos,
  };
}
