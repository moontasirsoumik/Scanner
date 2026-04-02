import type { FilterType } from '../../types/scan';
import type { CvMat } from '../../types/opencv';

type CV = typeof window.cv;

/**
 * Apply a filter to a canvas. Returns a new canvas with the filter applied.
 * Each filter is a multi-step pipeline designed to match the quality of
 * Microsoft Lens / CamScanner professional filters.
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

/**
 * Document filter — Microsoft Lens "Document" equivalent.
 * Goal: Clean white background, crisp dark text, removed shadows.
 *
 * Pipeline:
 * 1. Convert to grayscale
 * 2. Gaussian blur to reduce noise
 * 3. Compute local background using large morphological closing
 * 4. Divide original by background to remove uneven lighting / shadows
 * 5. Normalize the result for full dynamic range
 * 6. Sharpen with unsharp mask
 * 7. Final contrast push — stretch whites whiter, darks darker
 */
function applyDocumentFilter(cv: CV, src: CvMat, dst: CvMat): void {
  const gray = new cv.Mat();
  const blurred = new cv.Mat();
  const background = new cv.Mat();
  const divided = new cv.Mat();
  const normalized = new cv.Mat();
  const sharpened = new cv.Mat();
  const kernel = cv.matFromArray(3, 3, cv.CV_32F, [
    -0.3, -0.3, -0.3,
    -0.3, 3.4, -0.3,
    -0.3, -0.3, -0.3,
  ]);

  try {
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

    // Denoise slightly
    cv.GaussianBlur(gray, blurred, new cv.Size(3, 3), 0);

    // Estimate background illumination via morphological closing
    // removes text/content, leaving only the background gradient
    const morphEl = cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(51, 51));
    try {
      cv.morphologyEx(blurred, background, cv.MORPH_CLOSE, morphEl);
    } finally {
      morphEl.delete();
    }

    // Divide by background to normalize illumination (shadow removal)
    divideMatScaled(cv, blurred, background, divided);

    // Normalize to 0–255
    cv.normalize(divided, normalized, 0, 255, cv.NORM_MINMAX);

    // Sharpen with unsharp mask
    cv.filter2D(normalized, sharpened, cv.CV_8U, kernel);

    // Contrast push: make whites whiter, text darker
    applyContrastCurve(sharpened, dst, 220, 40);

    cv.cvtColor(dst, dst, cv.COLOR_GRAY2RGBA);
  } finally {
    gray.delete();
    blurred.delete();
    background.delete();
    divided.delete();
    normalized.delete();
    sharpened.delete();
    kernel.delete();
  }
}

/**
 * B&W filter — Clean binary output.
 * Goal: Pure black text on pure white, no gray zones, cleaned noise.
 *
 * Pipeline:
 * 1. Convert to grayscale
 * 2. Background removal via morphological closing + division
 * 3. Adaptive threshold for clean binary
 * 4. Morphological opening to clean noise specks
 */
function applyBlackWhiteFilter(cv: CV, src: CvMat, dst: CvMat): void {
  const gray = new cv.Mat();
  const blurred = new cv.Mat();
  const background = new cv.Mat();
  const divided = new cv.Mat();
  const normalized = new cv.Mat();
  const cleaned = new cv.Mat();

  try {
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

    // Smooth slightly
    cv.GaussianBlur(gray, blurred, new cv.Size(5, 5), 0);

    // Remove background illumination
    const morphEl = cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(51, 51));
    try {
      cv.morphologyEx(blurred, background, cv.MORPH_CLOSE, morphEl);
    } finally {
      morphEl.delete();
    }
    divideMatScaled(cv, blurred, background, divided);
    cv.normalize(divided, normalized, 0, 255, cv.NORM_MINMAX);

    // Adaptive threshold — larger block for more consistent output
    cv.adaptiveThreshold(
      normalized, dst,
      255, cv.ADAPTIVE_THRESH_GAUSSIAN_C, cv.THRESH_BINARY,
      31, 8,
    );

    // Clean up tiny noise specks
    const cleanEl = cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(2, 2));
    try {
      cv.morphologyEx(dst, cleaned, cv.MORPH_OPEN, cleanEl);
    } finally {
      cleanEl.delete();
    }
    cleaned.copyTo(dst);

    cv.cvtColor(dst, dst, cv.COLOR_GRAY2RGBA);
  } finally {
    gray.delete();
    blurred.delete();
    background.delete();
    divided.delete();
    normalized.delete();
    cleaned.delete();
  }
}

/**
 * Photo filter — Preserve natural colors with mild improvement.
 * Goal: Better contrast, natural saturation, slight sharpening.
 *
 * Pipeline:
 * 1. Per-channel normalize for auto white balance
 * 2. Convert to LAB, gently enhance L channel
 * 3. Mild sharpening
 */
function applyPhotoFilter(cv: CV, src: CvMat, dst: CvMat): void {
  const rgb = new cv.Mat();
  const balanced = new cv.Mat();
  const channels = new cv.MatVector();
  const sharpKernel = cv.matFromArray(3, 3, cv.CV_32F, [
    0, -0.3, 0,
    -0.3, 2.2, -0.3,
    0, -0.3, 0,
  ]);
  const chMats: CvMat[] = [];

  try {
    cv.cvtColor(src, rgb, cv.COLOR_RGBA2RGB);

    // Auto white balance: per-channel normalize
    cv.split(rgb, channels);
    for (let i = 0; i < 3; i++) {
      const ch = channels.get(i);
      chMats.push(ch);
      cv.normalize(ch, ch, 0, 255, cv.NORM_MINMAX);
    }
    cv.merge(channels, balanced);

    // Mild sharpen
    cv.filter2D(balanced, dst, cv.CV_8U, sharpKernel);

    cv.cvtColor(dst, dst, cv.COLOR_RGB2RGBA);
  } finally {
    rgb.delete();
    balanced.delete();
    channels.delete();
    sharpKernel.delete();
    chMats.forEach((m) => m.delete());
  }
}

/**
 * Enhance filter — aggressive improvement for faded/low-contrast docs.
 * Goal: Maximum readability, aggressive shadow removal, strong contrast.
 *
 * Pipeline:
 * 1. Per-channel auto white balance
 * 2. Convert to LAB, equalize L channel
 * 3. Aggressive unsharp mask
 */
function applyEnhanceFilter(cv: CV, src: CvMat, dst: CvMat): void {
  const rgb = new cv.Mat();
  const channels = new cv.MatVector();
  const balanced = new cv.Mat();
  const lab = new cv.Mat();
  const labChannels = new cv.MatVector();
  const merged = new cv.Mat();
  const sharpKernel = cv.matFromArray(3, 3, cv.CV_32F, [
    -0.5, -0.5, -0.5,
    -0.5, 5.0, -0.5,
    -0.5, -0.5, -0.5,
  ]);
  const chMats: CvMat[] = [];

  try {
    cv.cvtColor(src, rgb, cv.COLOR_RGBA2RGB);

    // Per-channel normalize for white balance
    cv.split(rgb, channels);
    for (let i = 0; i < 3; i++) {
      const ch = channels.get(i);
      chMats.push(ch);
      cv.normalize(ch, ch, 0, 255, cv.NORM_MINMAX);
    }
    cv.merge(channels, balanced);

    // LAB: equalize L channel for strong contrast
    cv.cvtColor(balanced, lab, cv.COLOR_RGB2Lab);
    cv.split(lab, labChannels);
    const lChannel = labChannels.get(0);
    chMats.push(lChannel);
    cv.equalizeHist(lChannel, lChannel);
    cv.merge(labChannels, merged);
    cv.cvtColor(merged, dst, cv.COLOR_Lab2RGB);

    // Aggressive sharpen
    const sharpened = new cv.Mat();
    try {
      cv.filter2D(dst, sharpened, cv.CV_8U, sharpKernel);
      sharpened.copyTo(dst);
    } finally {
      sharpened.delete();
    }

    cv.cvtColor(dst, dst, cv.COLOR_RGB2RGBA);
  } finally {
    rgb.delete();
    channels.delete();
    balanced.delete();
    lab.delete();
    labChannels.delete();
    merged.delete();
    sharpKernel.delete();
    chMats.forEach((m) => m.delete());
  }
}

/**
 * Divide src by background with scaling to remove uneven illumination.
 * result = (src / background) * 255
 */
function divideMatScaled(cv: CV, src: CvMat, background: CvMat, dst: CvMat): void {
  const srcFloat = new cv.Mat();
  const bgFloat = new cv.Mat();
  const resultFloat = new cv.Mat();

  try {
    src.convertTo(srcFloat, cv.CV_32F);
    background.convertTo(bgFloat, cv.CV_32F);

    // Avoid division by zero
    const ones = new cv.Mat(bgFloat.rows, bgFloat.cols, cv.CV_32F, new cv.Scalar(1));
    try {
      cv.max(bgFloat, ones, bgFloat);
    } finally {
      ones.delete();
    }

    cv.divide(srcFloat, bgFloat, resultFloat, 255);
    resultFloat.convertTo(dst, cv.CV_8U);
  } finally {
    srcFloat.delete();
    bgFloat.delete();
    resultFloat.delete();
  }
}

/**
 * Apply a contrast S-curve by clamping and stretching.
 * Pixels below darkPoint → 0, above lightPoint → 255, linear between.
 */
function applyContrastCurve(src: CvMat, dst: CvMat, lightPoint: number, darkPoint: number): void {
  src.copyTo(dst);
  const data = dst.data;
  const scale = 255 / (lightPoint - darkPoint);
  for (let i = 0; i < data.length; i++) {
    const v = data[i]!;
    if (v <= darkPoint) {
      data[i] = 0;
    } else if (v >= lightPoint) {
      data[i] = 255;
    } else {
      data[i] = Math.round((v - darkPoint) * scale);
    }
  }
}
