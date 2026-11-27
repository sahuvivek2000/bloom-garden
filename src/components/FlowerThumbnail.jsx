import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { getFlowerAssets } from '../flowers';
import { getFlowerVariant } from '../data/flowers';

const thumbnailCache = new Map();
let sharedRenderer = null;

function renderFlowerThumbnail(flowerId, variantId) {
  const key = `${flowerId}:${variantId}`;
  if (thumbnailCache.has(key)) return thumbnailCache.get(key);

  if (typeof document === 'undefined') return '';

  if (!sharedRenderer) {
    sharedRenderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    sharedRenderer.setSize(128, 128);
    sharedRenderer.setPixelRatio(1);
    sharedRenderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  const assets = getFlowerAssets(flowerId);
  const variant = getFlowerVariant(flowerId, variantId);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 10);

  const hemi = new THREE.HemisphereLight('#fef3c7', '#365314', 1.15);
  const dir = new THREE.DirectionalLight('#fffbeb', 1.8);
  dir.position.set(1.5, 2.2, 1.8);
  scene.add(hemi, dir);

  // Clone standard materials without wind vertex displacement for static crisp preview
  const petalMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    color: new THREE.Color(variant.hex),
    roughness: 0.4,
    side: THREE.DoubleSide,
  });

  const petalMesh = new THREE.Mesh(assets.petalGeometry, petalMat);
  scene.add(petalMesh);

  let centerMat = null;
  if (assets.centerGeometry) {
    centerMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    const centerMesh = new THREE.Mesh(assets.centerGeometry, centerMat);
    scene.add(centerMesh);
  }

  // Frame the bloom head nicely
  const box = new THREE.Box3().setFromObject(scene);
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z, 0.22);
  const dist = maxDim * 1.85;

  camera.position.set(center.x + dist * 0.35, center.y + dist * 0.65, center.z + dist * 0.88);
  camera.lookAt(center);

  sharedRenderer.render(scene, camera);
  const dataUrl = sharedRenderer.domElement.toDataURL('image/png');

  petalMat.dispose();
  if (centerMat) centerMat.dispose();

  thumbnailCache.set(key, dataUrl);
  return dataUrl;
}

export function FlowerThumbnail({ flowerId, variantId, alt }) {
  const [src, setSrc] = useState(() => thumbnailCache.get(`${flowerId}:${variantId}`) || '');

  useEffect(() => {
    let active = true;
    const id = requestAnimationFrame(() => {
      if (!active) return;
      const url = renderFlowerThumbnail(flowerId, variantId);
      setSrc(url);
    });
    return () => {
      active = false;
      cancelAnimationFrame(id);
    };
  }, [flowerId, variantId]);

  if (!src) {
    return <div className="h-11 w-11 rounded-full bg-white/10 animate-pulse" />;
  }

  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      className="h-12 w-12 object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)] pointer-events-none"
    />
  );
}
