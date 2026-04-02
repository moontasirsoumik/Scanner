import type { FilterType } from '../../types/scan';

/**
 * Apply a filter to a canvas. Returns a new canvas with the filter applied.
 * Each filter is a pure function: canvas in, canvas out.
 */
export function applyFilter(
  sourceCanvas: HTMLCanvasElement,
  filter: FilterType,
): HTMLCanvasElement {
  if (filter === 'original') return sourceCanvas;

  const cv = window.cv;
  const src = cv.imread(sourceCanvas);
  const dst = new cv.Mat();

  try {
    switch (filter) {
      case 'document':
        applyDocumentFilter(cv, src, dst);
        break;
      case 'bw':
        applyBlackWhiteFilter(cv, src, dst);
        break;
      case 'photo':
        applyPhotoFilter(cv, src, dst);
        break;
      case 'enhance':
        applyEnhanceFilter(cv, src, dst);
        break;
    }

    const output = document.createElement('canvas');
    output.width = sourceCanvas.width;
    output.height = sourceCanvas.height;
    cv.imshow(output, dst);
    return output;
  } finally {
    src.delete();
    dst.delete();
  }
}

function applyDocumentFilter(
  cv: typeof window.cv,
  src: import('../../types/opencv').CvMat,
  dst: import('../../types/opencv').CvMat,
): void {
  // Convert to grayscale, sharpen, and stretch contrast
  const gray = new cv.Mat();
  const sharpened = new cv.Mat();
  const kernel = cv.matFromArray(3, 3, cv.CV_32F, [
    0, -1, 0,
    -1, 5, -1,
    0, -1, 0,
  ]);

  try {
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.filter2D(gray, sharpened, cv.CV_8U, kernel);
    cv.normalize(sharpened, dst, 0, 255, cv.NORM_MINMAX);
    // Convert back to RGBA for display
    cv.cvtColor(dst, dst, cv.COLOR_GRAY2RGBA);
  } finally {
    gray.delete();
    sharpened.delete();
    kernel.delete();
  }
}

function applyBlackWhiteFilter(
  cv: typeof window.cv,
  src: import('../../types/opencv').CvMat,
  dst: import('../../types/opencv').CvMat,
): void {
  const ADAPTIVE_BLOCK_SIZE = 21;
  const ADAPTIVE_C = 10;

  const gray = new cv.Mat();
  try {
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.adaptiveThreshold(
      gray, dst,
      255, cv.ADAPTIVE_THRESH_GAUSSIAN_C, cv.THRESH_BINARY,
      ADAPTIVE_BLOCK_SIZE, ADAPTIVE_C,
    );
    cv.cvtColor(dst, dst, cv.COLOR_GRAY2RGBA);
  } finally {
    gray.delete();
  }
}

function applyPhotoFilter(
  cv: typeof window.cv,
  src: import('../../types/opencv').CvMat,
  dst: import('../../types/opencv').CvMat,
): void {
  // Mild auto-levels: per-channel normalize, preserving natural colors
  const channels = new cv.MatVector();
  const rgb = new cv.Mat();
  try {
    cv.cvtColor(src, rgb, cv.COLOR_RGBA2RGB);
    cv.split(rgb, channels);
    for (let i = 0; i < 3; i++) {
      const ch = channels.get(i);
      cv.normalize(ch, ch, 0, 255, cv.NORM_MINMAX);
    }
    cv.merge(channels, dst);
    cv.cvtColor(dst, dst, cv.COLOR_RGB2RGBA);
  } finally {
    channels.delete();
    rgb.delete();
  }
}

function applyEnhanceFilter(
  cv: typeof window.cv,
  src: import('../../types/opencv').CvMat,
  dst: import('../../types/opencv').CvMat,
): void {
  // Per-channel histogram equalization + sharpening
  const channels = new cv.MatVector();
  const rgb = new cv.Mat();
  const merged = new cv.Mat();
  const kernel = cv.matFromArray(3, 3, cv.CV_32F, [
    0, -0.5, 0,
    -0.5, 3, -0.5,
    0, -0.5, 0,
  ]);

  try {
    cv.cvtColor(src, rgb, cv.COLOR_RGBA2RGB);
    cv.split(rgb, channels);
    for (let i = 0; i < 3; i++) {
      const ch = channels.get(i);
      cv.equalizeHist(ch, ch);
    }
    cv.merge(channels, merged);
    cv.filter2D(merged, dst, cv.CV_8U, kernel);
    cv.cvtColor(dst, dst, cv.COLOR_RGB2RGBA);
  } finally {
    channels.delete();
    rgb.delete();
    merged.delete();
    kernel.delete();
  }
}
