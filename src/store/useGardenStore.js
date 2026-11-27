import { create } from 'zustand';
import { FLOWERS, FLOWER_MAP } from '../data/flowers';

const STORAGE_KEY = 'bloom-garden-layout-v3';
const HINT_KEY = 'bloom-garden-hint-seen';

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

/**
 * Generates a lush initial garden filled with Coral Flame tulips so the scene feels alive immediately.
 */
function createInitialGarden() {
  const count = 28;

  return Array.from({ length: count }, (_, idx) => {
    // Golden-angle spiral with organic jitter for a natural tulip meadow
    const angle = idx * 2.39996 + Math.sin(idx * 1.7) * 0.25;
    const radius = 0.35 + Math.sqrt((idx + 0.5) / count) * 3.1;

    return {
      id: `init-${idx}-tulip`,
      type: 'tulip',
      variantId: 'coral',
      x: Math.cos(angle) * radius,
      z: Math.sin(angle) * radius,
      rotation: (idx * 2.39996) % (Math.PI * 2),
      scale: 0.88 + ((idx * 17) % 26) / 100,
      seed: (idx * 0.37) % 1,
      plantedAt: 0, // Already bloomed on load
    };
  });
}

function loadSavedGarden() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGarden();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createInitialGarden();
    // Validate entries
    const valid = parsed
      .filter((f) => f && FLOWER_MAP[f.type] && Number.isFinite(f.x) && Number.isFinite(f.z))
      .map((f) => ({
        ...f,
        plantedAt: 0, // Already grown when reopened
      }));
    return valid;
  } catch {
    return createInitialGarden();
  }
}

function persistGarden(flowers) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(flowers));
  } catch {
    // Ignore storage quota errors
  }
}

function loadHintSeen() {
  try {
    return localStorage.getItem(HINT_KEY) === '1';
  } catch {
    return false;
  }
}

export const useGardenStore = create((set, get) => ({
  selectedFlowerId: 'tulip',
  selectedVariantId: 'coral',
  windLevel: 'gentle', // 'calm' | 'gentle' | 'windy'
  plantedFlowers: loadSavedGarden(),
  focusedFlowerId: null,
  qualityTier: 'high', // 'high' | 'medium' | 'low'
  soundEnabled: false,
  gyroEnabled: false,
  hasSeenHint: loadHintSeen(),

  selectFlower: (flowerId, variantId) => {
    const flower = FLOWER_MAP[flowerId];
    if (!flower) return;
    const nextVariant =
      variantId && flower.variants.some((v) => v.id === variantId)
        ? variantId
        : flower.variants[0].id;
    set({ selectedFlowerId: flowerId, selectedVariantId: nextVariant });
  },

  setWindLevel: (windLevel) => set({ windLevel }),

  plantFlower: (x, z) => {
    const { selectedFlowerId, selectedVariantId, plantedFlowers, hasSeenHint } = get();
    // Clamp within circular garden bed (radius 4.6)
    const dist = Math.hypot(x, z);
    const maxR = 4.6;
    const clampedX = dist > maxR ? (x / dist) * maxR : x;
    const clampedZ = dist > maxR ? (z / dist) * maxR : z;

    const newFlower = {
      id: uid(),
      type: selectedFlowerId,
      variantId: selectedVariantId,
      x: clampedX,
      z: clampedZ,
      rotation: Math.random() * Math.PI * 2,
      scale: 0.88 + Math.random() * 0.26,
      seed: Math.random(),
      plantedAt: performance.now(),
    };

    const next = [...plantedFlowers, newFlower];
    persistGarden(next);
    if (!hasSeenHint) {
      try {
        localStorage.setItem(HINT_KEY, '1');
      } catch {
        // ignore
      }
    }
    set({ plantedFlowers: next, hasSeenHint: true, focusedFlowerId: null });
    return newFlower;
  },

  removeFlower: (id) => {
    const next = get().plantedFlowers.filter((f) => f.id !== id);
    persistGarden(next);
    set((state) => ({
      plantedFlowers: next,
      focusedFlowerId: state.focusedFlowerId === id ? null : state.focusedFlowerId,
    }));
  },

  clearGarden: () => {
    persistGarden([]);
    set({ plantedFlowers: [], focusedFlowerId: null });
  },

  surpriseMe: () => {
    const count = 26;
    const now = performance.now();
    // Create 5 cluster centers for a natural bouquet layout
    const clusters = Array.from({ length: 5 }, (_, i) => {
      const angle = (i / 5) * Math.PI * 2 + Math.random() * 0.5;
      const r = 0.6 + Math.random() * 2.1;
      return {
        x: Math.cos(angle) * r,
        z: Math.sin(angle) * r,
        flower: FLOWERS[Math.floor(Math.random() * FLOWERS.length)],
      };
    });

    const next = Array.from({ length: count }, (_, i) => {
      const cluster = clusters[i % clusters.length];
      const useClusterFlower = Math.random() < 0.72;
      const flower = useClusterFlower
        ? cluster.flower
        : FLOWERS[Math.floor(Math.random() * FLOWERS.length)];
      const variant = flower.variants[Math.floor(Math.random() * flower.variants.length)];
      const angle = Math.random() * Math.PI * 2;
      const spread = 0.22 + Math.random() * 1.1;
      let x = cluster.x + Math.cos(angle) * spread;
      let z = cluster.z + Math.sin(angle) * spread;
      const d = Math.hypot(x, z);
      if (d > 4.2) {
        x = (x / d) * 4.2;
        z = (z / d) * 4.2;
      }
      return {
        id: uid(),
        type: flower.id,
        variantId: variant.id,
        x,
        z,
        rotation: Math.random() * Math.PI * 2,
        scale: 0.85 + Math.random() * 0.3,
        seed: Math.random(),
        plantedAt: now + i * 35, // Staggered bloom wave
      };
    });

    persistGarden(next);
    set({ plantedFlowers: next, focusedFlowerId: null });
  },

  fillWithSelected: () => {
    const { selectedFlowerId, selectedVariantId, plantedFlowers } = get();
    const now = performance.now();
    const count = 24;
    const additions = Array.from({ length: count }, (_, i) => {
      // Golden-angle spiral + organic jitter
      const angle = i * 2.39996 + (Math.random() - 0.5) * 0.5;
      const radius = 0.45 + Math.sqrt((i + 0.5) / count) * 3.45;
      return {
        id: uid(),
        type: selectedFlowerId,
        variantId: selectedVariantId,
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        rotation: Math.random() * Math.PI * 2,
        scale: 0.86 + Math.random() * 0.28,
        seed: Math.random(),
        plantedAt: now + i * 28,
      };
    });

    const next = [...plantedFlowers, ...additions];
    persistGarden(next);
    set({ plantedFlowers: next, focusedFlowerId: null });
  },

  setFocusedFlower: (focusedFlowerId) => set({ focusedFlowerId }),
  setQualityTier: (qualityTier) => set({ qualityTier }),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  setGyroEnabled: (gyroEnabled) => set({ gyroEnabled }),
  dismissHint: () => {
    try {
      localStorage.setItem(HINT_KEY, '1');
    } catch {
      // ignore
    }
    set({ hasSeenHint: true });
  },
}));
