import { useRef, useCallback } from 'react';

/**
 * Manages long-press detection with movement cancellation so camera orbits
 * never accidentally trigger a long-press removal.
 */
export function useLongPress(onLongPress, { delay = 480, moveThreshold = 10 } = {}) {
  const timerRef = useRef(null);
  const startPosRef = useRef({ x: 0, y: 0 });
  const triggeredRef = useRef(false);

  const cancel = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const start = useCallback(
    (clientX, clientY, payload) => {
      cancel();
      triggeredRef.current = false;
      startPosRef.current = { x: clientX, y: clientY };
      timerRef.current = setTimeout(() => {
        triggeredRef.current = true;
        onLongPress(payload);
      }, delay);
    },
    [cancel, delay, onLongPress]
  );

  const move = useCallback(
    (clientX, clientY) => {
      if (!timerRef.current) return;
      const dist = Math.hypot(clientX - startPosRef.current.x, clientY - startPosRef.current.y);
      if (dist > moveThreshold) {
        cancel();
      }
    },
    [cancel, moveThreshold]
  );

  return {
    start,
    move,
    cancel,
    wasTriggered: () => triggeredRef.current,
  };
}
