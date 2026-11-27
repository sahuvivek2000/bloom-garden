import * as THREE from 'three';
import {
  buildStemAndLeaves,
  createPetalGeometry,
  createStamenClusterGeometry,
  mergeGeometries,
} from './petalUtils';

export function buildLotus(spec) {
  const { stemHeight, config } = spec;
  const { stemGeometry, tipPos } = buildStemAndLeaves({
    height: stemHeight,
    curveX: 0.03,
    curveZ: -0.02,
    radiusBottom: 0.02,
    radiusTop: 0.012,
    leafCount: config.leafCount,
    leafStyle: config.leafStyle,
    leafLength: 0.22,
    leafWidth: 0.14,
  });

  const petalParts = [];
  const layers = config.petalsPerLayer || [6, 8, 10];

  layers.forEach((count, layerIdx) => {
    const t = layerIdx / (layers.length - 1);
    const tiltOut = 0.35 + t * 0.72;
    const radius = 0.04 + t * 0.035;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + layerIdx * 0.38;
      const p = createPetalGeometry({
        width: 0.085 + t * 0.02,
        length: 0.19 + t * 0.04,
        widthSegs: 6,
        lengthSegs: 8,
        shape: 'pointed',
        cup: 0.036,
        curl: -0.012,
        arch: 0.025,
        baseBrightness: 0.74,
        tipBrightness: 1.0,
      });

      p.rotateX(-Math.PI * 0.5 + tiltOut);
      p.translate(0, -layerIdx * 0.005, radius);
      p.rotateY(angle);
      petalParts.push(p);
    }
  });

  // Golden seed pod receptacle + stamens
  const pod = new THREE.CylinderGeometry(0.045, 0.022, 0.045, 10);
  pod.translate(0, 0.025, 0);
  const podCol = new Float32Array(pod.attributes.position.count * 3);
  const c = new THREE.Color('#eab308');
  for (let i = 0; i < pod.attributes.position.count; i++) {
    podCol[i * 3] = c.r;
    podCol[i * 3 + 1] = c.g;
    podCol[i * 3 + 2] = c.b;
  }
  pod.setAttribute('color', new THREE.BufferAttribute(podCol, 3));

  const stamens = createStamenClusterGeometry({
    count: 14,
    radius: 0.055,
    height: 0.065,
    antherHex: '#f59e0b',
    filamentHex: '#fef08a',
  });

  return {
    stemGeometry,
    petalGeometry: mergeGeometries(petalParts),
    centerGeometry: mergeGeometries([pod, stamens]),
    tipPos,
  };
}
