import { motion, AnimatePresence } from 'framer-motion';

export function LoadingScreen({ visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#162018] text-stone-100"
        >
          <motion.svg
            width="72"
            height="72"
            viewBox="0 0 128 128"
            initial={{ scale: 0.7, rotate: -15 }}
            animate={{ scale: [0.85, 1.05, 0.95], rotate: [0, 12, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <g transform="translate(64 64)">
              {[0, 72, 144, 216, 288].map((deg) => (
                <path
                  key={deg}
                  d="M0,-38 C16,-24 16,-6 0,0 C-16,-6 -16,-24 0,-38 Z"
                  fill="#fb7185"
                  opacity="0.9"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle r="9" fill="#fde047" />
            </g>
          </motion.svg>
          <p className="mt-4 font-serif text-xl tracking-wide text-stone-200">
            Bloom Garden
          </p>
          <p className="mt-1 text-xs text-stone-400">Preparing your meadow…</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
