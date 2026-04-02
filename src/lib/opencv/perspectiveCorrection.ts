import type { Quadrilateral } from '../../types/scan';
import { distance } from '../utils/geometry';

/**
 * Apply perspective correction to straighten a document.
 * Takes the source canvas and 4 corner points (normalized 0–1).
 * Returns a new canvas with the corrected document.
 */
export function correctPerspective(
  sourceCanvas: HTMLCanvasElement,
  corners: Quadrilateral,
): HTMLCanvasElement {
  const cv = window.cv;

  // Denormalize corners to pixel coordinates
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const tl = { x: corners.topLeft.x * w, y: corners.topLeft.y * h };
  const tr = { x: corners.topRight.x * w, y: corners.topRight.y * h };
  const br = { x: corners.bottomRight.x * w, y: corners.bottomRight.y * h };
  const bl = { x: corners.bottomLeft.x * w, y: corners.bottomLeft.y * h };

  // Calculate output dimensions from the longest edges
  const widthTop = distance(tl, tr);
  const widthBottom = distance(bl, br);
  const outputWidth = Math.round(Math.max(widthTop, widthBottom));

  const heightLeft = distance(tl, bl);
  const heightRight = distance(tr, br);
  const outputHeight = Math.round(Math.max(heightLeft, heightRight));

  const srcPoints = cv.matFromArray(4, 1, cv.CV_32FC2, [
    tl.x, tl.y, tr.x, tr.y, br.x, br.y, bl.x, bl.y,
  ]);
  const dstPoints = cv.matFromArray(4, 1, cv.CV_32FC2, [
    0, 0, outputWidth, 0, outputWidth, outputHeight, 0, outputHeight,
  ]);

  const src = cv.imread(sourceCanvas);
  const dst = new cv.Mat();
  const M = cv.getPerspectiveTransform(srcPoints, dstPoints);

  try {
    cv.warpPerspective(src, dst, M, new cv.Size(outputWidth, outputHeight));

    const outputCanvas = document.createElement('canvas');
    outputCanvas.width = outputWidth;
    outputCanvas.height = outputHeight;
    cv.imshow(outputCanvas, dst);
    return outputCanvas;
  } finally {
    srcPoints.delete();
    dstPoints.delete();
    src.delete();
    dst.delete();
    M.delete();
  }
}
