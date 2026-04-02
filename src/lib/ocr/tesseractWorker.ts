import { createWorker, type Worker } from 'tesseract.js';

let workerInstance: Worker | null = null;

/** Lazy-load and initialize the Tesseract.js worker */
async function getWorker(): Promise<Worker> {
  if (workerInstance) return workerInstance;
  workerInstance = await createWorker('eng');
  return workerInstance;
}

/** A word with its bounding box from OCR */
export interface OcrWord {
  text: string;
  bbox: { x0: number; y0: number; x1: number; y1: number };
  confidence: number;
}

/** Full OCR result with text and word-level data */
export interface OcrResult {
  text: string;
  words: OcrWord[];
  imageWidth: number;
  imageHeight: number;
}

/**
 * Run OCR on a canvas and return text with word bounding boxes.
 * Calls onProgress with 0–1 values during recognition.
 */
export async function recognizeText(
  canvas: HTMLCanvasElement,
  onProgress?: (progress: number) => void,
): Promise<OcrResult> {
  const worker = await getWorker();
  const result = await worker.recognize(canvas, undefined, {
    text: true,
  });
  onProgress?.(1);

  // Tesseract.js v7 returns word-level data on result.data but
  // the published types don't always expose it. Cast with runtime guards.
  const page = result.data as unknown as Record<string, unknown>;
  const text = typeof page['text'] === 'string' ? page['text'] : '';
  const rawWords = Array.isArray(page['words']) ? page['words'] : [];

  const words: OcrWord[] = rawWords
    .filter((w): w is { text: string; bbox: { x0: number; y0: number; x1: number; y1: number }; confidence: number } =>
      typeof w === 'object' && w !== null && 'text' in w && 'bbox' in w)
    .map((w) => ({
      text: w.text,
      bbox: w.bbox,
      confidence: w.confidence,
    }));

  return {
    text,
    words,
    imageWidth: canvas.width,
    imageHeight: canvas.height,
  };
}

/** Terminate the Tesseract worker to free memory */
export async function terminateOcrWorker(): Promise<void> {
  if (workerInstance) {
    await workerInstance.terminate();
    workerInstance = null;
  }
}
