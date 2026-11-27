import { motion } from 'framer-motion';
import { FLOWERS, FLOWER_MAP } from '../data/flowers';
import { useGardenStore } from '../store/useGardenStore';
import { FlowerThumbnail } from './FlowerThumbnail';

export function FlowerPalette() {
  const selectedFlowerId = useGardenStore((s) => s.selectedFlowerId);
  const selectedVariantId = useGardenStore((s) => s.selectedVariantId);
  const selectFlower = useGardenStore((s) => s.selectFlower);
  const focusedFlowerId = useGardenStore((s) => s.focusedFlowerId);

  const selectedSpec = FLOWER_MAP[selectedFlowerId] || FLOWERS[0];

  if (focusedFlowerId) return null;

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 px-3 safe-bottom"
    >
      {/* Color variant picker pill for the active flower */}
      <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/15 bg-stone-900/55 px-3 py-1.5 backdrop-blur-md shadow-lg">
        <span className="mr-1 font-serif text-sm italic text-stone-200/90">
          {selectedSpec.name}
        </span>
        <div className="h-3.5 w-px bg-white/15" />
        <div className="flex items-center gap-1.5 pl-1">
          {selectedSpec.variants.map((variant) => {
            const isActive = variant.id === selectedVariantId;
            return (
              <button
                key={variant.id}
                type="button"
                aria-label={`${selectedSpec.name} ${variant.name}`}
                onClick={() => selectFlower(selectedSpec.id, variant.id)}
                className={`relative flex h-7 w-7 items-center justify-center rounded-full transition-transform active:scale-90 ${
                  isActive ? 'ring-2 ring-white ring-offset-2 ring-offset-stone-900/80 scale-110' : 'opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: variant.hex }}
              />
            );
          })}
        </div>
      </div>

      {/* Horizontally scrollable flower tray */}
      <div className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-white/15 bg-stone-950/50 p-1.5 backdrop-blur-xl shadow-2xl">
        <div className="no-scrollbar flex items-stretch gap-1.5 overflow-x-auto px-1 py-0.5">
          {FLOWERS.map((flower) => {
            const isSelected = flower.id === selectedFlowerId;
            const previewVariantId = isSelected
              ? selectedVariantId
              : flower.variants[0].id;

            return (
              <button
                key={flower.id}
                type="button"
                onClick={() => selectFlower(flower.id, previewVariantId)}
                className={`group relative flex min-h-[76px] min-w-[74px] shrink-0 flex-col items-center justify-between rounded-xl px-2 py-1.5 transition-all active:scale-95 ${
                  isSelected
                    ? 'bg-white/20 ring-1 ring-white/40 shadow-inner'
                    : 'bg-white/5 hover:bg-white/10'
                }`}
              >
                <FlowerThumbnail
                  flowerId={flower.id}
                  variantId={previewVariantId}
                  alt={flower.name}
                />
                <span
                  className={`mt-0.5 max-w-[66px] truncate text-[11px] font-medium leading-tight ${
                    isSelected ? 'text-white' : 'text-stone-300'
                  }`}
                >
                  {flower.name.replace('Garden ', '').replace('Sacred ', '').replace('Oxeye ', '').replace('Iceland ', '').replace('Moth ', '').replace('Woodland ', '').replace('Pompon ', '')}
                </span>

                {/* Mini variant dots */}
                <div className="mt-1 flex gap-1">
                  {flower.variants.map((v) => (
                    <span
                      key={v.id}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: v.hex,
                        opacity: isSelected && v.id === selectedVariantId ? 1 : 0.45,
                      }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
