import { useRef, useCallback } from 'react';
import { useGardenStore } from '../store/useGardenStore';

/**
 * Coordinates tapping the ground to plant, double-tapping a flower to enter
 * focus mode, and tapping away to exit focus mode.
 */
export function usePlanting() {
  const plantFlower = useGardenStore((s) => s.plantFlower);
  const setFocusedFlower = useGardenStore((s) => s.setFocusedFlower);
  const focusedFlowerId = useGardenStore((s) => s.focusedFlowerId);

  const pointerDownPos = useRef({ x: 0, y: 0 });
  const lastTapRef = useRef({ time: 0, flowerId: null });

  const onGroundPointerDown = useCallback((e) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  }, []);

  const onGroundClick = useCallback(
    (e) => {
      e.stopPropagation();
      // Ignore drag-end clicks
      const dist = Math.hypot(
        e.clientX - pointerDownPos.current.x,
        e.clientY - pointerDownPos.current.y
      );
      if (dist > 8) return;

      if (focusedFlowerId) {
        setFocusedFlower(null);
        return;
      }

      plantFlower(e.point.x, e.point.z);
    },
    [focusedFlowerId, plantFlower, setFocusedFlower]
  );

  const onFlowerTap = useCallback(
    (flowerId) => {
      const now = performance.now();
      const last = lastTapRef.current;
      if (last.flowerId === flowerId && now - last.time < 340) {
        setFocusedFlower(flowerId);
        lastTapRef.current = { time: 0, flowerId: null };
      } else {
        lastTapRef.current = { time: now, flowerId };
      }
    },
    [setFocusedFlower]
  );

  return {
    onGroundPointerDown,
    onGroundClick,
    onFlowerTap,
  };
}
