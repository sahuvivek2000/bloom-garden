import * as THREE from 'three';

/**
 * Generates a subtle procedural botanical vein normal map.
 * Used on both petals and leaves for realistic surface micro-detail.
 */
let cachedVeinNormalMap = null;
export function getVeinNormalMap() {
  if (cachedVeinNormalMap) return cachedVeinNormalMap;
  const size = 128;
  const data = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / (size - 1);
    for (let x = 0; x < size; x++) {
      const u = x / (size - 1);
      const cx = (u - 0.5) * 2.0; // [-1, 1] across width

      // Central midrib + gentle diverging lateral veins
      const midrib = Math.exp(-Math.abs(cx) * 18.0) * 0.6;
      const veinPattern = Math.sin((v * 14.0 - Math.abs(cx) * 5.5) * Math.PI);
      const lateral = veinPattern * Math.exp(-Math.abs(cx) * 1.4) * 0.25;
      const fine = Math.sin(u * 42.0) * 0.08;

      const nx = Math.max(-1, Math.min(1, (cx > 0 ? -1 : 1) * midrib * 0.4 + lateral * 0.3 + fine));
      const ny = Math.max(-1, Math.min(1, lateral * 0.2));
      const nz = Math.sqrt(Math.max(0.01, 1.0 - nx * nx - ny * ny));

      const idx = (y * size + x) * 4;
      data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  cachedVeinNormalMap = tex;
  return tex;
}

/**
 * Merges an array of indexed or non-indexed BufferGeometries into one
 * BufferGeometry with position, normal, uv, and color attributes.
 */
export function mergeGeometries(geometries) {
  const valid = geometries.filter((g) => g && g.attributes.position);
  if (valid.length === 0) {
    const empty = new THREE.BufferGeometry();
    empty.setAttribute('position', new THREE.Float32BufferAttribute([], 3));
    empty.setAttribute('normal', new THREE.Float32BufferAttribute([], 3));
    empty.setAttribute('uv', new THREE.Float32BufferAttribute([], 2));
    empty.setAttribute('color', new THREE.Float32BufferAttribute([], 3));
    return empty;
  }

  let totalVerts = 0;
  let totalIndices = 0;

  const prepared = valid.map((g) => {
    const pos = g.attributes.position;
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) {
      const uvs = new Float32Array(pos.count * 2);
      g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    }
    if (!g.attributes.color) {
      const cols = new Float32Array(pos.count * 3).fill(1);
      g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    }
    totalVerts += pos.count;
    totalIndices += g.index ? g.index.count : pos.count;
    return g;
  });

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const colors = new Float32Array(totalVerts * 3);
  const indices = new Uint32Array(totalIndices);

  let vOffset = 0;
  let iOffset = 0;

  for (const g of prepared) {
    const count = g.attributes.position.count;
    positions.set(g.attributes.position.array, vOffset * 3);
    normals.set(g.attributes.normal.array, vOffset * 3);
    uvs.set(g.attributes.uv.array, vOffset * 2);
    colors.set(g.attributes.color.array, vOffset * 3);

    if (g.index) {
      const idxArr = g.index.array;
      for (let i = 0; i < idxArr.length; i++) {
        indices[iOffset + i] = idxArr[i] + vOffset;
      }
      iOffset += idxArr.length;
    } else {
      for (let i = 0; i < count; i++) {
        indices[iOffset + i] = vOffset + i;
      }
      iOffset += count;
    }
    vOffset += count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Creates a subdivided, curved botanical petal geometry anchored at (0,0,0)
 * extending along +Z (or +Y before rotation).
 */
export function createPetalGeometry({
  width = 0.08,
  length = 0.14,
  widthSegs = 6,
  lengthSegs = 8,
  shape = 'teardrop', // 'teardrop' | 'pointed' | 'heart' | 'strap' | 'ruffled' | 'quill'
  cup = 0.02,
  curl = 0.03,
  arch = 0.02,
  baseBrightness = 0.66,
  tipBrightness = 1.0,
} = {}) {
  const geo = new THREE.BufferGeometry();
  const cols = widthSegs + 1;
  const rows = lengthSegs + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const colors = new Float32Array(cols * rows * 3);
  const indices = [];

  const baseC = new THREE.Color(baseBrightness, baseBrightness * 0.96, baseBrightness * 0.98);
  const tipC = new THREE.Color(tipBrightness, tipBrightness, tipBrightness);
  const tmpC = new THREE.Color();

  for (let r = 0; r < rows; r++) {
    const v = r / lengthSegs; // 0 at base, 1 at tip

    // Width profile along length
    let profile = 1.0;
    if (shape === 'teardrop') {
      profile = Math.sin(Math.pow(v, 0.65) * Math.PI);
      profile = Math.max(0.08, profile);
    } else if (shape === 'pointed') {
      profile = Math.sin(Math.pow(v, 0.55) * Math.PI) * (1.0 - 0.35 * Math.pow(v, 2));
      profile = Math.max(0.02, profile);
    } else if (shape === 'heart') {
      profile = Math.sin(Math.pow(v, 0.6) * Math.PI) * (0.9 + 0.25 * v);
      profile = Math.max(0.06, profile);
    } else if (shape === 'strap') {
      profile = 0.35 + 0.65 * Math.sin(Math.pow(v, 0.5) * Math.PI);
    } else if (shape === 'ruffled') {
      profile = Math.sin(Math.pow(v, 0.55) * Math.PI) * (1.0 + 0.14 * Math.sin(v * 18.0));
      profile = Math.max(0.08, profile);
    } else if (shape === 'quill') {
      profile = 0.45 + 0.55 * Math.sin(v * Math.PI);
    }

    for (let c = 0; c < cols; c++) {
      const u = c / widthSegs; // 0..1
      const sx = (u - 0.5) * 2.0; // -1..1

      let x = sx * (width * 0.5) * profile;
      let z = v * length;

      // Heart notch at tip
      if (shape === 'heart' && v > 0.78) {
        const notch = (1.0 - Math.abs(sx)) * (v - 0.78) * 0.12 * length;
        z -= notch;
      }

      // Cupping across width + arch along length + tip curl
      const cupY = (sx * sx) * cup * Math.sin(v * Math.PI * 0.85);
      const archY = Math.sin(v * Math.PI) * arch;
      const curlY = -Math.pow(Math.max(0, v - 0.45) / 0.55, 2.0) * curl;
      const ruffleY =
        shape === 'ruffled' ? Math.sin(sx * 7.0 + v * 5.0) * 0.012 * v : 0;

      // Quill rolls edges inward
      if (shape === 'quill') {
        const q = Math.sin(v * Math.PI) * 0.015;
        x *= 1.0 - Math.abs(sx) * 0.25;
        positions[(r * cols + c) * 3] = x;
        positions[(r * cols + c) * 3 + 1] = cupY + archY + curlY + q * sx * sx;
        positions[(r * cols + c) * 3 + 2] = z;
      } else {
        positions[(r * cols + c) * 3] = x;
        positions[(r * cols + c) * 3 + 1] = cupY + archY + curlY + ruffleY;
        positions[(r * cols + c) * 3 + 2] = z;
      }

      const idx2 = (r * cols + c) * 2;
      uvs[idx2] = u;
      uvs[idx2 + 1] = v;

      tmpC.copy(baseC).lerp(tipC, Math.pow(v, 0.8));
      const idx3 = (r * cols + c) * 3;
      colors[idx3] = tmpC.r;
      colors[idx3 + 1] = tmpC.g;
      colors[idx3 + 2] = tmpC.b;
    }
  }

  for (let r = 0; r < lengthSegs; r++) {
    for (let c = 0; c < widthSegs; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a tapered, gently curved botanical stem from y=0 to y=height.
 */
export function createStemGeometry({
  height = 1.0,
  curveX = 0.04,
  curveZ = 0.03,
  radiusBottom = 0.018,
  radiusTop = 0.01,
  radialSegs = 6,
  heightSegs = 10,
} = {}) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(curveX * 0.35, height * 0.35, curveZ * 0.35),
    new THREE.Vector3(curveX * 0.8, height * 0.72, curveZ * 0.8),
    new THREE.Vector3(curveX, height, curveZ),
  ]);

  const points = curve.getPoints(heightSegs);
  const frames = curve.computeFrenetFrames(heightSegs, false);

  const vertCount = (heightSegs + 1) * (radialSegs + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const colors = new Float32Array(vertCount * 3);
  const indices = [];

  const baseColor = new THREE.Color('#2d4e2a');
  const topColor = new THREE.Color('#4f7f3e');
  const tmpColor = new THREE.Color();

  for (let i = 0; i <= heightSegs; i++) {
    const t = i / heightSegs;
    const p = points[i];
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const radius = THREE.MathUtils.lerp(radiusBottom, radiusTop, t);

    tmpColor.copy(baseColor).lerp(topColor, t);

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      const sin = Math.sin(theta);
      const cos = Math.cos(theta);

      const vx = p.x + radius * (cos * N.x + sin * B.x);
      const vy = p.y + radius * (cos * N.y + sin * B.y);
      const vz = p.z + radius * (cos * N.z + sin * B.z);

      const idx = i * (radialSegs + 1) + j;
      positions[idx * 3] = vx;
      positions[idx * 3 + 1] = vy;
      positions[idx * 3 + 2] = vz;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = t;

      colors[idx * 3] = tmpColor.r;
      colors[idx * 3 + 1] = tmpColor.g;
      colors[idx * 3 + 2] = tmpColor.b;
    }
  }

  for (let i = 0; i < heightSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = a + 1;
      const c = (i + 1) * (radialSegs + 1) + j;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  return {
    geometry: geo,
    curve,
    tipPos: points[points.length - 1].clone(),
  };
}

/**
 * Creates a veined leaf with natural droop and style variations.
 */
export function createLeafGeometry({
  length = 0.24,
  width = 0.08,
  droop = 0.08,
  style = 'serrated',
} = {}) {
  const shapeMap = {
    serrated: 'pointed',
    broad: 'heart',
    strap: 'strap',
    narrow: 'strap',
    lobed: 'ruffled',
    fern: 'ruffled',
    pad: 'teardrop',
  };

  const geo = createPetalGeometry({
    width: style === 'narrow' ? width * 0.45 : style === 'pad' ? width * 1.6 : width,
    length: style === 'strap' ? length * 1.35 : length,
    widthSegs: 4,
    lengthSegs: 6,
    shape: shapeMap[style] || 'pointed',
    cup: style === 'pad' ? 0.005 : 0.014,
    curl: droop,
    arch: droop * 0.5,
    baseBrightness: 1.0,
    tipBrightness: 1.0,
  });

  // Override vertex colors with natural botanical leaf greens
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const col = geo.attributes.color;
  const baseGreen = new THREE.Color('#2f552b');
  const tipGreen = new THREE.Color('#5b8d47');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const v = uv.getY(i);
    tmp.copy(baseGreen).lerp(tipGreen, v);
    col.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  col.needsUpdate = true;
  return geo;
}

/**
 * Helper to build a stem + leaves geometry for a flower, returning both
 * the merged stem/leaf geometry and the stem curve/tip for attaching the bloom.
 */
export function buildStemAndLeaves({
  height,
  curveX = 0.04,
  curveZ = 0.02,
  radiusBottom = 0.017,
  radiusTop = 0.009,
  leafCount = 3,
  leafStyle = 'serrated',
  leafLength = 0.22,
  leafWidth = 0.075,
}) {
  const { geometry: stemGeo, curve, tipPos } = createStemGeometry({
    height,
    curveX,
    curveZ,
    radiusBottom,
    radiusTop,
  });

  const parts = [stemGeo];

  for (let i = 0; i < leafCount; i++) {
    const t = leafStyle === 'strap' ? 0.08 + i * 0.06 : 0.22 + (i / Math.max(1, leafCount)) * 0.48;
    const attach = curve.getPoint(t);
    const leaf = createLeafGeometry({
      length: leafLength * (0.85 + 0.25 * (1 - t)),
      width: leafWidth,
      droop: leafStyle === 'strap' ? 0.05 : 0.07,
      style: leafStyle,
    });

    const angle = i * 2.39996 + 0.4;
    const tilt = leafStyle === 'strap' ? -0.95 : -0.45;
    leaf.rotateX(tilt);
    leaf.rotateY(angle);
    leaf.translate(attach.x, attach.y, attach.z);
    parts.push(leaf);
  }

  return {
    stemGeometry: mergeGeometries(parts),
    tipPos,
    curve,
  };
}

/**
 * Phyllotaxis seed disc (golden angle 137.508 deg) for Sunflowers & Daisies.
 */
export function createSeedDiscGeometry({
  radius = 0.12,
  seedCount = 64,
  domeHeight = 0.03,
  innerHex = '#3b2314',
  outerHex = '#713f12',
} = {}) {
  const parts = [];
  const baseDome = new THREE.SphereGeometry(radius, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
  baseDome.scale(1, domeHeight / radius, 1);

  const innerC = new THREE.Color(innerHex);
  const outerC = new THREE.Color(outerHex);
  const tmpC = new THREE.Color();

  const domePos = baseDome.attributes.position;
  const domeColors = new Float32Array(domePos.count * 3);
  for (let i = 0; i < domePos.count; i++) {
    const r = Math.hypot(domePos.getX(i), domePos.getZ(i)) / radius;
    tmpC.copy(innerC).lerp(outerC, r);
    domeColors[i * 3] = tmpC.r;
    domeColors[i * 3 + 1] = tmpC.g;
    domeColors[i * 3 + 2] = tmpC.b;
  }
  baseDome.setAttribute('color', new THREE.BufferAttribute(domeColors, 3));
  parts.push(baseDome);

  const goldenAngle = 2.39996323;
  for (let i = 0; i < seedCount; i++) {
    const frac = (i + 0.5) / seedCount;
    const r = Math.sqrt(frac) * radius * 0.94;
    const theta = i * goldenAngle;
    const y = Math.cos((r / radius) * (Math.PI * 0.48)) * domeHeight;

    const seed = new THREE.SphereGeometry(radius * 0.075, 5, 4);
    const seedCol = new Float32Array(seed.attributes.position.count * 3);
    tmpC.copy(innerC).lerp(outerC, frac);
    for (let k = 0; k < seed.attributes.position.count; k++) {
      seedCol[k * 3] = tmpC.r;
      seedCol[k * 3 + 1] = tmpC.g;
      seedCol[k * 3 + 2] = tmpC.b;
    }
    seed.setAttribute('color', new THREE.BufferAttribute(seedCol, 3));
    seed.translate(Math.cos(theta) * r, y, Math.sin(theta) * r);
    parts.push(seed);
  }

  return mergeGeometries(parts);
}

/**
 * Delicate stamen cluster for Poppy, Cherry Blossom, Lotus, etc.
 */
export function createStamenClusterGeometry({
  count = 12,
  radius = 0.045,
  height = 0.055,
  antherHex = '#facc15',
  filamentHex = '#fef08a',
} = {}) {
  const parts = [];
  const filC = new THREE.Color(filamentHex);
  const antC = new THREE.Color(antherHex);

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const r = radius * (0.45 + 0.55 * ((i % 2) * 0.5 + 0.5));
    const fil = new THREE.CylinderGeometry(0.0025, 0.003, height, 4);
    fil.translate(0, height * 0.5, 0);
    const fc = new Float32Array(fil.attributes.position.count * 3);
    for (let k = 0; k < fil.attributes.position.count; k++) {
      fc[k * 3] = filC.r;
      fc[k * 3 + 1] = filC.g;
      fc[k * 3 + 2] = filC.b;
    }
    fil.setAttribute('color', new THREE.BufferAttribute(fc, 3));
    fil.rotateZ(0.28);
    fil.rotateY(angle);
    fil.translate(Math.cos(angle) * r * 0.2, 0, Math.sin(angle) * r * 0.2);
    parts.push(fil);

    const ant = new THREE.SphereGeometry(0.0065, 5, 4);
    const ac = new Float32Array(ant.attributes.position.count * 3);
    for (let k = 0; k < ant.attributes.position.count; k++) {
      ac[k * 3] = antC.r;
      ac[k * 3 + 1] = antC.g;
      ac[k * 3 + 2] = antC.b;
    }
    ant.setAttribute('color', new THREE.BufferAttribute(ac, 3));
    ant.translate(Math.cos(angle) * r * 0.45, height * 0.95, Math.sin(angle) * r * 0.45);
    parts.push(ant);
  }

  return mergeGeometries(parts);
}
