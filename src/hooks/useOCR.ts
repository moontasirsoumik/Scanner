import { useState, useCallback } from 'react';
import { useUiStore } from '../store/uiStore';
import type { OcrResult } from '../lib/ocr/tesseractWorker';

interface UseOCRReturn {
  isLoading: boolean;
  progress: number;
  recognizeFromCanvas: (canvas: HTMLCanvasElement) => Promise<OcrResult>;
}

/**
 * Hook for lazy-loading Tesseract.js and running OCR.
 * Only loads the WASM worker when first called.
 */
export function useOCR(): UseOCRReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const setOcrStatus = useUiStore((s) => s.setOcrStatus);

  const recognizeFromCanvas = useCallback(
    async (canvas: HTMLCanvasElement): Promise<OcrResult> => {
      setIsLoading(true);
      setProgress(0);
      setOcrStatus({ state: 'loading' });

      try {
        const { recognizeText } = await import('../lib/ocr/tesseractWorker');
        setOcrStatus({ state: 'recognizing', progress: 0 });

        const result = await recognizeText(canvas, (p) => {
          setProgress(p);
          setOcrStatus({ state: 'recognizing', progress: p });
        });

        setOcrStatus({ state: 'done', text: result.text });
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'OCR failed';
        setOcrStatus({ state: 'error', message });
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [setOcrStatus],
  );

  return { isLoading, progress, recognizeFromCanvas };
}
