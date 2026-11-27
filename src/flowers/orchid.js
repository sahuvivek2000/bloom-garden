import * as THREE from 'three';
import {
  buildStemAndLeaves,
  createPetalGeometry,
  mergeGeometries,
} from './petalUtils';

export function buildOrchid(spec) {
  const { stemHeight, config } = spec;
  const { stemGeometry, tipPos } = buildStemAndLeaves({
    height: stemHeight,
    curveX: 0.1,
    curveZ: 0.03,
    radiusBottom: 0.016,
    radiusTop: 0.008,
    leafCount: config.leafCount,
    leafStyle: config.leafStyle,
    leafLength: 0.26,
    leafWidth: 0.11,
  });

  const petalParts = [];
  const centerParts = [];

  const blooms = [
    { x: 0, y: 0.01, z: 0.02, scale: 1.0, ry: 0 },
    { x: -0.05, y: -0.14, z: 0.04, scale: 0.85, ry: 0.35 },
  ];

  blooms.forEach((b) => {
    const localPetals = [];

    // 3 outer sepals (top, bottom-left, bottom-right)
    const sepalAngles = [0, (Math.PI * 2) / 3, -(Math.PI * 2) / 3];
    sepalAngles.forEach((ang) => {
      const s = createPetalGeometry({
        width: 0.068,
        length: 0.125,
        widthSegs: 5,
        lengthSegs: 7,
        shape: 'pointed',
        cup: 0.012,
        curl: 0.02,
        baseBrightness: 0.78,
        tipBrightness: 1.0,
      });
      s.rotateX(-Math.PI * 0.5);
      s.rotateZ(ang);
      localPetals.push(s);
    });

    // 2 broad lateral moth wings
    [-1, 1].forEach((side) => {
      const wing = createPetalGeometry({
        width: 0.11,
        length: 0.12,
        widthSegs: 6,
        lengthSegs: 7,
        shape: 'heart',
        cup: 0.016,
        curl: 0.015,
        baseBrightness: 0.82,
        tipBrightness: 1.0,
      });
      wing.rotateX(-Math.PI * 0.5);
      wing.rotateZ(side * 1.15);
      wing.translate(0, 0, 0.008);
      localPetals.push(wing);
    });

    const bloomGeo = mergeGeometries(localPetals);
    bloomGeo.scale(b.scale, b.scale, b.scale);
    bloomGeo.rotateY(b.ry);
    bloomGeo.translate(b.x, b.y, b.z);
    petalParts.push(bloomGeo);

    // Sculpted central lip (labellum)
    const lip = createPetalGeometry({
      width: 0.055,
      length: 0.075,
      widthSegs: 5,
      lengthSegs: 6,
      shape: 'ruffled',
      cup: 0.025,
      curl: 0.025,
      baseBrightness: 1.0,
      tipBrightness: 1.0,
    });
    const pos = lip.attributes.position;
    const col = lip.attributes.color;
    const lipC = new THREE.Color('#f59e0b');
    for (let i = 0; i < pos.count; i++) {
      col.setXYZ(i, lipC.r, lipC.g, lipC.b);
    }
    lip.rotateX(0.35);
    lip.scale(b.scale, b.scale, b.scale);
    lip.rotateY(b.ry);
    lip.translate(b.x, b.y - 0.01 * b.scale, b.z + 0.018 * b.scale);
    centerParts.push(lip);
  });

  return {
    stemGeometry,
    petalGeometry: mergeGeometries(petalParts),
    centerGeometry: mergeGeometries(centerParts),
    tipPos,
  };
}
