import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wind,
  Sparkles,
  Trash2,
  Flower2,
  Volume2,
  VolumeX,
  Compass,
} from 'lucide-react';
import { useGardenStore } from '../store/useGardenStore';

const WIND_OPTIONS = [
  { id: 'calm', label: 'Calm' },
  { id: 'gentle', label: 'Gentle' },
  { id: 'windy', label: 'Windy' },
];

export function Controls() {
  const windLevel = useGardenStore((s) => s.windLevel);
  const setWindLevel = useGardenStore((s) => s.setWindLevel);
  const plantedCount = useGardenStore((s) => s.plantedFlowers.length);
  const surpriseMe = useGardenStore((s) => s.surpriseMe);
  const fillWithSelected = useGardenStore((s) => s.fillWithSelected);
  const clearGarden = useGardenStore((s) => s.clearGarden);
  const soundEnabled = useGardenStore((s) => s.soundEnabled);
  const toggleSound = useGardenStore((s) => s.toggleSound);
  const gyroEnabled = useGardenStore((s) => s.gyroEnabled);
  const setGyroEnabled = useGardenStore((s) => s.setGyroEnabled);
  const hasSeenHint = useGardenStore((s) => s.hasSeenHint);
  const dismissHint = useGardenStore((s) => s.dismissHint);
  const focusedFlowerId = useGardenStore((s) => s.focusedFlowerId);

  const [confirmClear, setConfirmClear] = useState(false);

  const handleGyroToggle = async () => {
    if (gyroEnabled) {
      setGyroEnabled(false);
      return;
    }
    if (
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
      try {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res === 'granted') setGyroEnabled(true);
      } catch {
        // Permission denied or unavailable
      }
    } else if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      setGyroEnabled(true);
    }
  };

  if (focusedFlowerId) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-2 px-3 safe-top">
      {/* Top header row */}
      <div className="flex items-center justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/15 bg-stone-950/45 px-3.5 py-1.5 backdrop-blur-md shadow-lg">
          <h1 className="font-serif text-lg font-semibold tracking-wide text-stone-100">
            Bloom Garden
          </h1>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-stone-300">
            {plantedCount}
          </span>
        </div>

        {/* Sound & Gyro toggles */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleGyroToggle}
            aria-label="Toggle gyroscope parallax"
            title="Gyroscope parallax"
            className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-colors active:scale-95 ${
              gyroEnabled
                ? 'border-emerald-300/40 bg-emerald-500/25 text-emerald-100'
                : 'border-white/15 bg-stone-950/45 text-stone-300 hover:bg-stone-900/60'
            }`}
          >
            <Compass className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute ambient sound' : 'Play ambient sound'}
            title="Ambient wind & birds"
            className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-colors active:scale-95 ${
              soundEnabled
                ? 'border-amber-300/40 bg-amber-500/25 text-amber-100'
                : 'border-white/15 bg-stone-950/45 text-stone-300 hover:bg-stone-900/60'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Breeze & quick actions row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Wind level segmented control */}
        <div className="pointer-events-auto flex items-center rounded-full border border-white/15 bg-stone-950/45 p-1 backdrop-blur-md shadow-md">
          <Wind className="ml-2 mr-1.5 h-3.5 w-3.5 text-stone-300" />
          {WIND_OPTIONS.map((opt) => {
            const active = windLevel === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setWindLevel(opt.id)}
                className={`min-h-[36px] rounded-full px-2.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-white/20 text-white shadow-sm'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Quick actions */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={surpriseMe}
            className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/15 bg-stone-950/45 px-3 text-xs font-medium text-stone-100 backdrop-blur-md transition hover:bg-white/15 active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>Surprise</span>
          </button>

          <button
            type="button"
            onClick={fillWithSelected}
            className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/15 bg-stone-950/45 px-3 text-xs font-medium text-stone-100 backdrop-blur-md transition hover:bg-white/15 active:scale-95"
          >
            <Flower2 className="h-3.5 w-3.5 text-rose-300" />
            <span>Fill</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (confirmClear) {
                clearGarden();
                setConfirmClear(false);
              } else {
                setConfirmClear(true);
                setTimeout(() => setConfirmClear(false), 2600);
              }
            }}
            aria-label="Clear garden"
            className={`flex min-h-[44px] items-center gap-1 rounded-full border px-3 text-xs font-medium backdrop-blur-md transition active:scale-95 ${
              confirmClear
                ? 'border-rose-400/50 bg-rose-500/35 text-rose-100'
                : 'border-white/15 bg-stone-950/45 text-stone-300 hover:bg-white/15'
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" />
            {confirmClear && <span>Confirm</span>}
          </button>
        </div>
      </div>

      {/* First-launch gentle hint */}
      <AnimatePresence>
        {!hasSeenHint && (
          <motion.button
            type="button"
            onClick={dismissHint}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="pointer-events-auto self-center mt-2 rounded-full border border-white/20 bg-stone-900/65 px-4 py-1.5 text-xs text-stone-200 backdrop-blur-md shadow-lg"
          >
            Tap the ground to plant · Double-tap a bloom to inspect
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
