import type { Quadrilateral } from '../../types/scan';
import { orderPoints } from '../utils/geometry';

const CANNY_THRESHOLD_LOW = 50;
const CANNY_THRESHOLD_HIGH = 150;
const GAUSSIAN_KERNEL_SIZE = 5;
const MIN_AREA_RATIO = 0.1;
const APPROX_POLY_EPSILON_FACTOR = 0.02;
const EDGE_DETECTION_SIZE = 640;

/**
 * Detect a document quadrilateral from a canvas.
 * Runs Canny edge detection + contour finding at reduced resolution.
 * Returns normalized 0–1 corners or null if no document found.
 */
export function detectEdges(canvas: HTMLCanvasElement): Quadrilateral | null {
  const cv = window.cv;
  if (!cv) return null;

  // Scale down for performance
  const scale = Math.min(1, EDGE_DETECTION_SIZE / Math.max(canvas.width, canvas.height));
  const smallCanvas = document.createElement('canvas');
  smallCanvas.width = Math.round(canvas.width * scale);
  smallCanvas.height = Math.round(canvas.height * scale);
  const ctx = smallCanvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);

  const src = cv.imread(smallCanvas);
  const gray = new cv.Mat();
  const blurred = new cv.Mat();
  const edges = new cv.Mat();
  const contours = new cv.MatVector();
  const hierarchy = new cv.Mat();

  try {
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.GaussianBlur(gray, blurred, new cv.Size(GAUSSIAN_KERNEL_SIZE, GAUSSIAN_KERNEL_SIZE), 0);
    cv.Canny(blurred, edges, CANNY_THRESHOLD_LOW, CANNY_THRESHOLD_HIGH);
    cv.findContours(edges, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

    const imageArea = smallCanvas.width * smallCanvas.height;
    let bestQuad: Quadrilateral | null = null;
    let bestArea = 0;

    for (let i = 0; i < contours.size(); i++) {
      const contour = contours.get(i);
      const area = cv.contourArea(contour);

      if (area < imageArea * MIN_AREA_RATIO) continue;

      const peri = cv.arcLength(contour, true);
      const approx = new cv.Mat();
      try {
        cv.approxPolyDP(contour, approx, APPROX_POLY_EPSILON_FACTOR * peri, true);

        if (approx.rows === 4 && area > bestArea) {
          const points = [];
          for (let j = 0; j < 4; j++) {
            const ptr = approx.intPtr(j, 0);
            points.push({
              x: ptr[0]! / smallCanvas.width,
              y: ptr[1]! / smallCanvas.height,
            });
          }
          bestQuad = orderPoints(points);
          bestArea = area;
        }
      } finally {
        approx.delete();
      }
    }

    return bestQuad;
  } finally {
    src.delete();
    gray.delete();
    blurred.delete();
    edges.delete();
    contours.delete();
    hierarchy.delete();
  }
}
