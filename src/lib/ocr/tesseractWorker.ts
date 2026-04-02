import { createWorker, type Worker } from 'tesseract.js';

let workerInstance: Worker | null = null;

/** Lazy-load and initialize the Tesseract.js worker */
async function getWorker(): Promise<Worker> {
  if (workerInstance) return workerInstance;
  workerInstance = await createWorker('eng');
  return workerInstance;
}

/**
 * Run OCR on a canvas and return the recognized text.
 * Calls onProgress with 0–1 values during recognition.
 */
export async function recognizeText(
  canvas: HTMLCanvasElement,
  onProgress?: (progress: number) => void,
): Promise<string> {
  const worker = await getWorker();
  const result = await worker.recognize(canvas, undefined, {
    text: true,
  });
  onProgress?.(1);
  return result.data.text;
}

/** Terminate the Tesseract worker to free memory */
export async function terminateOcrWorker(): Promise<void> {
  if (workerInstance) {
    await workerInstance.terminate();
    workerInstance = null;
  }
}
