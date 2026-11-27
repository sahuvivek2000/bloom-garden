/**
 * Flower Catalog Configuration
 * ----------------------------
 * Every flower type in Bloom Garden is defined here.
 * Adding a new flower type only requires adding an entry to `FLOWERS`
 * and registering its procedural geometry builder in `/src/flowers/index.js`
 * (or reusing an existing builder with custom `config` parameters).
 */

export const FLOWERS = [
  {
    id: 'rose',
    name: 'Garden Rose',
    scientificName: 'Rosa gallica',
    fact: 'Rose petals unfurl in a Fibonacci spiral so each inner petal shields the center.',
    stemHeight: 1.05,
    bloomRadius: 0.24,
    variants: [
      { id: 'crimson', name: 'Crimson', hex: '#e11d48', tipHex: '#fb7185' },
      { id: 'blush', name: 'Blush Pink', hex: '#f472b6', tipHex: '#fbcfe8' },
      { id: 'ivory', name: 'Ivory', hex: '#fef3c7', tipHex: '#ffffff' },
    ],
    config: {
      layers: 4,
      petalsPerLayer: [5, 7, 9, 11],
      curl: 0.55,
      leafCount: 3,
      leafStyle: 'serrated',
    },
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    scientificName: 'Helianthus annuus',
    fact: 'The seed disc follows the golden angle of 137.5° to pack florets with zero wasted space.',
    stemHeight: 1.48,
    bloomRadius: 0.36,
    variants: [
      { id: 'gold', name: 'Golden', hex: '#facc15', tipHex: '#fef08a' },
      { id: 'amber', name: 'Autumn Amber', hex: '#f59e0b', tipHex: '#fde047' },
      { id: 'ruby', name: 'Velvet Red', hex: '#dc2626', tipHex: '#f97316' },
    ],
    config: {
      rayPetals: 22,
      discRadius: 0.14,
      seedCount: 96,
      leafCount: 3,
      leafStyle: 'broad',
    },
  },
  {
    id: 'tulip',
    name: 'Tulip',
    scientificName: 'Tulipa gesneriana',
    fact: 'Tulip stems continue growing by up to an inch even after being cut and placed in water.',
    stemHeight: 0.92,
    bloomRadius: 0.18,
    variants: [
      { id: 'coral', name: 'Coral Flame', hex: '#fb7185', tipHex: '#fed7aa' },
      { id: 'plum', name: 'Royal Plum', hex: '#9333ea', tipHex: '#e9d5ff' },
      { id: 'butter', name: 'Buttercup', hex: '#fde047', tipHex: '#fef9c3' },
    ],
    config: {
      petalCount: 6,
      cupDepth: 0.26,
      leafCount: 2,
      leafStyle: 'strap',
    },
  },
  {
    id: 'lotus',
    name: 'Sacred Lotus',
    scientificName: 'Nelumbo nucifera',
    fact: 'Microscopic wax crystals on lotus petals repel water droplets and carry away dust.',
    stemHeight: 0.85,
    bloomRadius: 0.32,
    variants: [
      { id: 'rosewater', name: 'Rosewater', hex: '#f9a8d4', tipHex: '#fdf2f8' },
      { id: 'pearl', name: 'Pure Pearl', hex: '#f8fafc', tipHex: '#fef3c7' },
      { id: 'peach', name: 'Dawn Peach', hex: '#fdba74', tipHex: '#fff7ed' },
    ],
    config: {
      layers: 3,
      petalsPerLayer: [6, 8, 10],
      leafCount: 2,
      leafStyle: 'pad',
    },
  },
  {
    id: 'lavender',
    name: 'Lavender',
    scientificName: 'Lavandula angustifolia',
    fact: 'Each slender spike holds dozens of tiny tubular florets rich in aromatic essential oils.',
    stemHeight: 0.98,
    bloomRadius: 0.12,
    variants: [
      { id: 'violet', name: 'Provence', hex: '#8b5cf6', tipHex: '#ddd6fe' },
      { id: 'indigo', name: 'Deep Indigo', hex: '#6366f1', tipHex: '#c7d2fe' },
      { id: 'rose', name: 'Rose Lavender', hex: '#d946ef', tipHex: '#f5d0fe' },
    ],
    config: {
      whorls: 10,
      floretsPerWhorl: 6,
      leafCount: 4,
      leafStyle: 'narrow',
    },
  },
  {
    id: 'daisy',
    name: 'Oxeye Daisy',
    scientificName: 'Leucanthemum vulgare',
    fact: 'A daisy is actually two flowers in one: a sunny disc of florets ringed by white rays.',
    stemHeight: 0.82,
    bloomRadius: 0.24,
    variants: [
      { id: 'classic', name: 'Snow White', hex: '#f8fafc', tipHex: '#ffffff' },
      { id: 'pink', name: 'Painted Pink', hex: '#f9a8d4', tipHex: '#fce7f3' },
      { id: 'sky', name: 'Bluebell Tint', hex: '#bae6fd', tipHex: '#f0f9ff' },
    ],
    config: {
      rayPetals: 20,
      discRadius: 0.075,
      leafCount: 3,
      leafStyle: 'lobed',
    },
  },
  {
    id: 'cherryBlossom',
    name: 'Cherry Blossom',
    scientificName: 'Prunus serrulata',
    fact: 'Notched sakura petals open in delicate clusters that signal the arrival of spring.',
    stemHeight: 1.15,
    bloomRadius: 0.25,
    variants: [
      { id: 'sakura', name: 'Sakura Pink', hex: '#fbcfe8', tipHex: '#fff1f2' },
      { id: 'blossom', name: 'Deep Rose', hex: '#f472b6', tipHex: '#fbcfe8' },
      { id: 'snow', name: 'Yoshino White', hex: '#fff1f2', tipHex: '#ffffff' },
    ],
    config: {
      clusterCount: 3,
      petalsPerBloom: 5,
      leafCount: 3,
      leafStyle: 'serrated',
    },
  },
  {
    id: 'poppy',
    name: 'Iceland Poppy',
    scientificName: 'Papaver nudicaule',
    fact: 'Poppy petals are crinkled inside the bud like silk and smooth out within hours of opening.',
    stemHeight: 0.96,
    bloomRadius: 0.25,
    variants: [
      { id: 'scarlet', name: 'Scarlet', hex: '#ef4444', tipHex: '#fca5a5' },
      { id: 'tangerine', name: 'Tangerine', hex: '#f97316', tipHex: '#fdba74' },
      { id: 'saffron', name: 'Saffron', hex: '#eab308', tipHex: '#fef08a' },
    ],
    config: {
      petalCount: 4,
      cupDepth: 0.14,
      leafCount: 3,
      leafStyle: 'lobed',
    },
  },
  {
    id: 'marigold',
    name: 'Marigold',
    scientificName: 'Tagetes erecta',
    fact: 'Marigold roots release natural compounds that protect neighboring garden plants from pests.',
    stemHeight: 0.76,
    bloomRadius: 0.22,
    variants: [
      { id: 'marigold', name: 'Saffron Gold', hex: '#f59e0b', tipHex: '#fde047' },
      { id: 'flame', name: 'Burnt Orange', hex: '#ea580c', tipHex: '#fb923c' },
      { id: 'lemon', name: 'Lemon Pom', hex: '#facc15', tipHex: '#fef9c3' },
    ],
    config: {
      layers: 5,
      petalsPerLayer: [14, 12, 10, 8, 6],
      leafCount: 4,
      leafStyle: 'fern',
    },
  },
  {
    id: 'orchid',
    name: 'Moth Orchid',
    scientificName: 'Phalaenopsis',
    fact: 'Orchid symmetry mimics visiting pollinators, featuring a sculpted central lip petal.',
    stemHeight: 1.12,
    bloomRadius: 0.24,
    variants: [
      { id: 'magenta', name: 'Royal Magenta', hex: '#d946ef', tipHex: '#fae8ff' },
      { id: 'alabaster', name: 'Alabaster', hex: '#fdf4ff', tipHex: '#ffffff' },
      { id: 'apricot', name: 'Sunset', hex: '#fb923c', tipHex: '#fed7aa' },
    ],
    config: {
      bloomCount: 2,
      leafCount: 2,
      leafStyle: 'broad',
    },
  },
  {
    id: 'bluebell',
    name: 'Woodland Bluebell',
    scientificName: 'Hyacinthoides non-scripta',
    fact: 'Nodding bell-shaped blooms hang from one side of an arched stem in dappled shade.',
    stemHeight: 0.78,
    bloomRadius: 0.15,
    variants: [
      { id: 'cobalt', name: 'Cobalt Blue', hex: '#60a5fa', tipHex: '#dbeafe' },
      { id: 'periwinkle', name: 'Periwinkle', hex: '#818cf8', tipHex: '#e0e7ff' },
      { id: 'pearl', name: 'White Bell', hex: '#e2e8f0', tipHex: '#ffffff' },
    ],
    config: {
      bellCount: 5,
      leafCount: 3,
      leafStyle: 'strap',
    },
  },
  {
    id: 'dahlia',
    name: 'Pompon Dahlia',
    scientificName: 'Dahlia pinnata',
    fact: 'Dahlia petals roll into neat geometric quills arranged in concentric rings.',
    stemHeight: 1.08,
    bloomRadius: 0.26,
    variants: [
      { id: 'berry', name: 'Berry Wine', hex: '#be185d', tipHex: '#f9a8d4' },
      { id: 'peach', name: 'Apricot Cream', hex: '#fb7185', tipHex: '#ffedd5' },
      { id: 'lilac', name: 'Soft Lilac', hex: '#a78bfa', tipHex: '#ede9fe' },
    ],
    config: {
      layers: 4,
      petalsPerLayer: [14, 12, 9, 6],
      leafCount: 3,
      leafStyle: 'serrated',
    },
  },
];

export const FLOWER_MAP = Object.fromEntries(FLOWERS.map((f) => [f.id, f]));

export function getFlowerVariant(flowerId, variantId) {
  const flower = FLOWER_MAP[flowerId] || FLOWERS[0];
  return flower.variants.find((v) => v.id === variantId) || flower.variants[0];
}
