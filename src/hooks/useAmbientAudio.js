import { useEffect, useRef } from 'react';
import { useGardenStore } from '../store/useGardenStore';

/**
 * Procedural Web Audio synthesizer for gentle breeze rustle and occasional
 * distant songbird chirps. Off by default; zero external audio assets needed.
 */
export function useAmbientAudio() {
  const soundEnabled = useGardenStore((s) => s.soundEnabled);
  const windLevel = useGardenStore((s) => s.windLevel);

  const ctxRef = useRef(null);
  const windGainRef = useRef(null);
  const filterRef = useRef(null);
  const birdTimerRef = useRef(null);

  useEffect(() => {
    if (!soundEnabled) {
      if (birdTimerRef.current) clearTimeout(birdTimerRef.current);
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
        windGainRef.current = null;
        filterRef.current = null;
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    ctxRef.current = ctx;

    // Create pink-ish filtered noise for soft wind
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.08) * 0.25;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.8;
    filterRef.current = filter;

    const gain = ctx.createGain();
    gain.gain.value = 0.06;
    windGainRef.current = gain;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    // Occasional soft bird chirp
    const scheduleBird = () => {
      if (!ctxRef.current || ctxRef.current.state === 'closed') return;
      const delay = 3500 + Math.random() * 6500;
      birdTimerRef.current = setTimeout(() => {
        if (!ctxRef.current || ctxRef.current.state === 'closed') return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const birdGain = ctx.createGain();
        const baseFreq = 2200 + Math.random() * 1100;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.28, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 0.19);

        birdGain.gain.setValueAtTime(0.0001, now);
        birdGain.gain.exponentialRampToValueAtTime(0.018, now + 0.03);
        birdGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

        osc.connect(birdGain);
        birdGain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
        scheduleBird();
      }, delay);
    };
    scheduleBird();

    return () => {
      if (birdTimerRef.current) clearTimeout(birdTimerRef.current);
      ctx.close().catch(() => {});
    };
  }, [soundEnabled]);

  useEffect(() => {
    if (!ctxRef.current || !windGainRef.current || !filterRef.current) return;
    const now = ctxRef.current.currentTime;
    const targetGain = windLevel === 'calm' ? 0.03 : windLevel === 'windy' ? 0.12 : 0.065;
    const targetFreq = windLevel === 'calm' ? 240 : windLevel === 'windy' ? 520 : 350;
    windGainRef.current.gain.setTargetAtTime(targetGain, now, 0.5);
    filterRef.current.frequency.setTargetAtTime(targetFreq, now, 0.5);
  }, [windLevel]);
}
