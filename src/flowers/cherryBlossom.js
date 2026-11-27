import {
  buildStemAndLeaves,
  createPetalGeometry,
  createStamenClusterGeometry,
  mergeGeometries,
} from './petalUtils';

export function buildCherryBlossom(spec) {
  const { stemHeight, config } = spec;
  const { stemGeometry, tipPos } = buildStemAndLeaves({
    height: stemHeight,
    curveX: 0.08,
    curveZ: 0.04,
    radiusBottom: 0.018,
    radiusTop: 0.009,
    leafCount: config.leafCount,
    leafStyle: config.leafStyle,
    leafLength: 0.18,
    leafWidth: 0.07,
  });

  const petalParts = [];
  const centerParts = [];
  const clusters = [
    { x: 0, y: 0.02, z: 0, rx: 0.25, ry: 0.1 },
    { x: -0.09, y: -0.03, z: 0.05, rx: 0.45, ry: -0.5 },
    { x: 0.09, y: -0.02, z: -0.04, rx: 0.35, ry: 0.6 },
  ];

  const count = config.petalsPerBloom || 5;

  clusters.forEach((cl) => {
    const localPetals = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const p = createPetalGeometry({
        width: 0.068,
        length: 0.095,
        widthSegs: 6,
        lengthSegs: 7,
        shape: 'heart',
        cup: 0.014,
        curl: 0.012,
        arch: 0.015,
        baseBrightness: 0.78,
        tipBrightness: 1.0,
      });

      p.rotateX(-0.18);
      p.translate(0, 0, 0.012);
      p.rotateY(angle);
      localPetals.push(p);
    }

    const bloom = mergeGeometries(localPetals);
    bloom.rotateX(cl.rx);
    bloom.rotateY(cl.ry);
    bloom.translate(cl.x, cl.y, cl.z);
    petalParts.push(bloom);

    const stamens = createStamenClusterGeometry({
      count: 9,
      radius: 0.028,
      height: 0.038,
      antherHex: '#f43f5e',
      filamentHex: '#fda4af',
    });
    stamens.rotateX(cl.rx);
    stamens.rotateY(cl.ry);
    stamens.translate(cl.x, cl.y, cl.z);
    centerParts.push(stamens);
  });

  return {
    stemGeometry,
    petalGeometry: mergeGeometries(petalParts),
    centerGeometry: mergeGeometries(centerParts),
    tipPos,
  };
}
