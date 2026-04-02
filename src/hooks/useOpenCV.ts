import { useState, useCallback } from 'react';
import { loadOpenCV } from '../lib/opencv/loader';

interface UseOpenCVReturn {
  isLoaded: boolean;
  isLoading: boolean;
  error: string | null;
  load: () => Promise<void>;
}

/**
 * Hook to lazy-load OpenCV.js WASM.
 * Call `load()` before any OpenCV operation.
 */
export function useOpenCV(): UseOpenCVReturn {
  const [isLoaded, setIsLoaded] = useState(
    typeof window !== 'undefined' && !!window.cv && typeof window.cv.imread === 'function',
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (isLoaded) return;
    setIsLoading(true);
    setError(null);

    try {
      await loadOpenCV();
      setIsLoaded(true);
    } catch {
      setError('Failed to load image processing engine. Check your connection.');
    } finally {
      setIsLoading(false);
    }
  }, [isLoaded]);

  return { isLoaded, isLoading, error, load };
}
