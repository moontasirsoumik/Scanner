import { useEffect, useRef, useCallback } from 'react';
import type { DetectionStatus, Quadrilateral } from '../types/scan';

const AUTO_CAPTURE_DELAY_MS = 1500;

interface UseAutoCaptureOptions {
  status: DetectionStatus;
  corners: Quadrilateral | null;
  enabled: boolean;
  onCapture: () => void;
}

/**
 * Hook to trigger auto-capture when edges are stable for a duration.
 * Only fires once per stable detection; resets if edges move.
 */
export function useAutoCapture({
  status,
  corners,
  enabled,
  onCapture,
}: UseAutoCaptureOptions): void {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasFiredRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!enabled || status !== 'locked' || !corners) {
      clearTimer();
      hasFiredRef.current = false;
      return;
    }

    if (hasFiredRef.current) return;

    timerRef.current = setTimeout(() => {
      hasFiredRef.current = true;
      onCapture();
    }, AUTO_CAPTURE_DELAY_MS);

    return clearTimer;
  }, [status, corners, enabled, onCapture, clearTimer]);
}
