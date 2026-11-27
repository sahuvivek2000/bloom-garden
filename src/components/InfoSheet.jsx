import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2 } from 'lucide-react';
import { useGardenStore } from '../store/useGardenStore';
import { FLOWER_MAP, getFlowerVariant } from '../data/flowers';

export function InfoSheet() {
  const focusedFlowerId = useGardenStore((s) => s.focusedFlowerId);
  const plantedFlowers = useGardenStore((s) => s.plantedFlowers);
  const setFocusedFlower = useGardenStore((s) => s.setFocusedFlower);
  const removeFlower = useGardenStore((s) => s.removeFlower);

  const flower = focusedFlowerId
    ? plantedFlowers.find((f) => f.id === focusedFlowerId)
    : null;
  const spec = flower ? FLOWER_MAP[flower.type] : null;
  const variant = flower ? getFlowerVariant(flower.type, flower.variantId) : null;

  return (
    <AnimatePresence>
      {flower && spec && variant && (
        <motion.div
          key={flower.id}
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 safe-bottom"
        >
          <div className="pointer-events-auto w-full max-w-md rounded-3xl border border-white/20 bg-stone-950/65 p-5 backdrop-blur-xl shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full ring-2 ring-white/40"
                    style={{ backgroundColor: variant.hex }}
                  />
                  <span className="text-xs font-medium uppercase tracking-wider text-stone-300">
                    {variant.name}
                  </span>
                </div>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-white">
                  {spec.name}
                </h2>
                <p className="font-serif text-sm italic text-stone-400">
                  {spec.scientificName}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => removeFlower(flower.id)}
                  aria-label="Remove flower"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-stone-300 transition hover:bg-rose-500/30 hover:text-rose-100 active:scale-95"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFocusedFlower(null)}
                  aria-label="Close focus view"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-stone-200">
              {spec.fact}
            </p>

            <p className="mt-3 text-[11px] text-stone-400">
              Tap anywhere outside to return to the garden
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
