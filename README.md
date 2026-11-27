# Bloom Garden

A mobile-first interactive 3D botanical garden built with React 18, Three.js (`@react-three/fiber` & `@react-three/drei`), custom GLSL wind shaders, Zustand, Framer Motion, and Tailwind CSS.

## Features
- **12 Procedural Flower Types**: Garden Rose, Sunflower, Tulip, Sacred Lotus, Lavender, Oxeye Daisy, Cherry Blossom, Iceland Poppy, Marigold, Moth Orchid, Woodland Bluebell, and Pompon Dahlia — each with 3 color variants.
- **Custom GLSL Wind & Translucency**: Shared vertex shader injected via `onBeforeCompile` with layered 2D fBm noise, traveling gusts, arc-length stem preservation, petal-tip flutter, touch-drag local gusts with damped spring-back, and golden-hour petal backlight.
- **Grow-from-Seed & Focus Mode**: Tap the ground to plant a flower (stem rises, bud opens), long-press any flower to remove it, and double-tap a bloom to glide into Focus Mode with botanical facts.
- **Mobile-First & PWA**: `100dvh` portrait-first layout, 44px+ touch targets, adaptive quality via `PerformanceMonitor`, `prefers-reduced-motion` support, optional Web Audio breeze/birds & gyroscope parallax, `localStorage` persistence, and offline service worker.

## Install & Run

```bash
cd bloom-garden
npm install
npm run dev
```

To build for production and preview:

```bash
npm run build
npm run preview
```

## How to Add a New Flower Type

1. **Add the flower config in `src/data/flowers.js`**:
   Append a new object to the `FLOWERS` array:
   ```js
   {
     id: 'peony',
     name: 'Garden Peony',
     scientificName: 'Paeonia lactiflora',
     fact: 'Peonies can live and bloom for over a century in the same garden spot.',
     stemHeight: 0.95,
     bloomRadius: 0.28,
     variants: [
       { id: 'blush', name: 'Coral Charm', hex: '#fb7185', tipHex: '#fecdd3' },
       { id: 'white', name: 'Duchesse', hex: '#f8fafc', tipHex: '#ffffff' },
     ],
     config: {
       layers: 4,
       petalsPerLayer: [6, 9, 12, 14],
       leafCount: 3,
       leafStyle: 'serrated',
     },
   }
   ```

2. **Create a procedural generator in `src/flowers/peony.js`**:
   Use the shared helpers in `src/flowers/petalUtils.js` (`buildStemAndLeaves`, `createPetalGeometry`, `createStamenClusterGeometry`, `mergeGeometries`) and return `{ stemGeometry, petalGeometry, centerGeometry, tipPos }`.

3. **Register the builder in `src/flowers/index.js`**:
   Import `buildPeony` and add `peony: buildPeony` to the `BUILDERS` map.

The new flower will automatically appear in the scrollable `FlowerPalette` with a rendered 3D thumbnail, color variant swatches, instanced wind sway, grow-from-seed animation, and Focus Mode support.
