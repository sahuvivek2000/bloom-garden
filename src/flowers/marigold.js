import {
  buildStemAndLeaves,
  createPetalGeometry,
  mergeGeometries,
} from './petalUtils';

export function buildMarigold(spec) {
  const { stemHeight, config } = spec;
  const { stemGeometry, tipPos } = buildStemAndLeaves({
    height: stemHeight,
    curveX: 0.03,
    curveZ: -0.02,
    radiusBottom: 0.017,
    radiusTop: 0.011,
    leafCount: config.leafCount,
    leafStyle: config.leafStyle,
    leafLength: 0.2,
    leafWidth: 0.075,
  });

  const petalParts = [];
  const layers = config.petalsPerLayer || [14, 12, 10, 8, 6];

  layers.forEach((count, layerIdx) => {
    const t = layerIdx / (layers.length - 1);
    const radius = 0.065 * (1.0 - t * 0.78);
    const yOffset = t * 0.055;
    const tilt = 0.2 - t * 0.95;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + layerIdx * 0.42;
      const p = createPetalGeometry({
        width: 0.058 * (1.0 - t * 0.35),
        length: 0.088 * (1.0 - t * 0.3),
        widthSegs: 5,
        lengthSegs: 6,
        shape: 'ruffled',
        cup: 0.022,
        curl: 0.02,
        arch: 0.015,
        baseBrightness: 0.62,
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
