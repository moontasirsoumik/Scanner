import { useRef, useEffect, useCallback, useState } from 'react';
import { detectEdges } from '../lib/opencv/edgeDetection';
import type { Quadrilateral, DetectionStatus } from '../types/scan';

const DETECTION_INTERVAL_MS = 100;
const STABILITY_THRESHOLD = 0.02;
const STABILITY_COUNT_TARGET = 15;

interface UseEdgeDetectionOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isActive: boolean;
  isOpenCVReady: boolean;
}

interface UseEdgeDetectionReturn {
  corners: Quadrilateral | null;
  status: DetectionStatus;
}

/**
 * Hook to run real-time edge detection on a video stream.
 * Returns the detected document corners and current detection status.
 */
export function useEdgeDetection({
  videoRef,
  isActive,
  isOpenCVReady,
}: UseEdgeDetectionOptions): UseEdgeDetectionReturn {
  const [corners, setCorners] = useState<Quadrilateral | null>(null);
  const [status, setStatus] = useState<DetectionStatus>('searching');
  const lastCornersRef = useRef<Quadrilateral | null>(null);
  const stableCountRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const detect = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < video.HAVE_CURRENT_DATA) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);

    const detected = detectEdges(canvas);

    if (!detected) {
      setCorners(null);
      setStatus('searching');
      stableCountRef.current = 0;
      lastCornersRef.current = null;
      return;
    }

    setCorners(detected);

    // Check stability against last detection
    if (lastCornersRef.current && cornersAreClose(lastCornersRef.current, detected)) {
      stableCountRef.current++;
      if (stableCountRef.current >= STABILITY_COUNT_TARGET) {
        setStatus('locked');
      } else {
        setStatus('unstable');
      }
    } else {
      stableCountRef.current = 0;
      setStatus('unstable');
    }

    lastCornersRef.current = detected;
  }, [videoRef]);

  useEffect(() => {
    if (!isActive || !isOpenCVReady) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(detect, DETECTION_INTERVAL_MS);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isActive, isOpenCVReady, detect]);

  return { corners, status };
}

function cornersAreClose(a: Quadrilateral, b: Quadrilateral): boolean {
  const keys: (keyof Quadrilateral)[] = ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'];
  return keys.every((key) => {
    const dx = Math.abs(a[key].x - b[key].x);
    const dy = Math.abs(a[key].y - b[key].y);
    return dx < STABILITY_THRESHOLD && dy < STABILITY_THRESHOLD;
  });
}
