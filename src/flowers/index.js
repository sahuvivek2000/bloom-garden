import * as THREE from 'three';
import { FLOWER_MAP } from '../data/flowers';
import { getVeinNormalMap } from './petalUtils';
import { applyWindShader } from '../shaders/wind.glsl';
import { buildRose } from './rose';
import { buildSunflower } from './sunflower';
import { buildTulip } from './tulip';
import { buildLotus } from './lotus';
import { buildLavender } from './lavender';
import { buildDaisy } from './daisy';
import { buildCherryBlossom } from './cherryBlossom';
import { buildPoppy } from './poppy';
import { buildMarigold } from './marigold';
import { buildOrchid } from './orchid';
import { buildBluebell } from './bluebell';
import { buildDahlia } from './dahlia';

const BUILDERS = {
  rose: buildRose,
  sunflower: buildSunflower,
  tulip: buildTulip,
  lotus: buildLotus,
  lavender: buildLavender,
  daisy: buildDaisy,
  cherryBlossom: buildCherryBlossom,
  poppy: buildPoppy,
  marigold: buildMarigold,
  orchid: buildOrchid,
  bluebell: buildBluebell,
  dahlia: buildDahlia,
};

const geometryCache = new Map();
const materialCache = new Map();

/**
 * Returns cached { stemGeometry, petalGeometry, centerGeometry, tipPos }
 * for a given flower type id.
 */
export function getFlowerAssets(flowerId) {
  if (geometryCache.has(flowerId)) {
    return geometryCache.get(flowerId);
  }

  const spec = FLOWER_MAP[flowerId] || FLOWER_MAP.rose;
  const builder = BUILDERS[flowerId] || buildRose;
  const built = builder(spec);

  const veinMap = getVeinNormalMap();

  const stemMat = applyWindShader(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.65,
      metalness: 0.02,
      normalMap: veinMap,
      normalScale: new THREE.Vector2(0.35, 0.35),
      side: THREE.DoubleSide,
    }),
    {
      maxHeight: spec.stemHeight,
      baseHeight: 0.0,
      flutterAmount: 0.012,
      translucency: 0.25,
      cacheKey: `stem-${flowerId}`,
    }
  );

  const petalMat = applyWindShader(
    new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.42,
      metalness: 0.0,
      sheen: 0.65,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color('#fff7ed'),
      normalMap: veinMap,
      normalScale: new THREE.Vector2(0.24, 0.24),
      side: THREE.DoubleSide,
    }),
    {
      maxHeight: spec.stemHeight,
      baseHeight: built.tipPos.y,
      flutterAmount: 0.022,
      translucency: 0.72,
      cacheKey: `petal-${flowerId}`,
    }
  );

  const centerMat = built.centerGeometry
    ? applyWindShader(
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.72,
          metalness: 0.02,
        }),
        {
          maxHeight: spec.stemHeight,
          baseHeight: built.tipPos.y,
          flutterAmount: 0.008,
          translucency: 0.0,
          cacheKey: `center-${flowerId}`,
        }
      )
    : null;

  const entry = {
    ...built,
    stemMaterial: stemMat,
    petalMaterial: petalMat,
    centerMaterial: centerMat,
  };

  geometryCache.set(flowerId, entry);
  materialCache.set(flowerId, { stemMat, petalMat, centerMat });
  return entry;
}
