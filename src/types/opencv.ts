/** OpenCV.js type declarations for the subset we use */

export interface OpenCVModule {
  Mat: new (...args: unknown[]) => CvMat;
  MatVector: new () => CvMatVector;
  Scalar: new (...args: number[]) => CvScalar;
  imread: (canvas: HTMLCanvasElement) => CvMat;
  imshow: (canvas: HTMLCanvasElement, mat: CvMat) => void;
  cvtColor: (src: CvMat, dst: CvMat, code: number) => void;
  GaussianBlur: (src: CvMat, dst: CvMat, ksize: CvSize, sigmaX: number) => void;
  Canny: (src: CvMat, dst: CvMat, threshold1: number, threshold2: number) => void;
  findContours: (
    image: CvMat,
    contours: CvMatVector,
    hierarchy: CvMat,
    mode: number,
    method: number,
  ) => void;
  contourArea: (contour: CvMat) => number;
  arcLength: (curve: CvMat, closed: boolean) => number;
  approxPolyDP: (curve: CvMat, approxCurve: CvMat, epsilon: number, closed: boolean) => void;
  getPerspectiveTransform: (src: CvMat, dst: CvMat) => CvMat;
  warpPerspective: (
    src: CvMat,
    dst: CvMat,
    M: CvMat,
    dsize: CvSize,
  ) => void;
  matFromArray: (rows: number, cols: number, type: number, data: number[]) => CvMat;
  Size: new (width: number, height: number) => CvSize;
  threshold: (src: CvMat, dst: CvMat, thresh: number, maxval: number, type: number) => void;
  adaptiveThreshold: (
    src: CvMat,
    dst: CvMat,
    maxValue: number,
    adaptiveMethod: number,
    thresholdType: number,
    blockSize: number,
    C: number,
  ) => void;
  equalizeHist: (src: CvMat, dst: CvMat) => void;
  split: (src: CvMat, mv: CvMatVector) => void;
  merge: (mv: CvMatVector, dst: CvMat) => void;
  filter2D: (src: CvMat, dst: CvMat, ddepth: number, kernel: CvMat) => void;
  normalize: (
    src: CvMat,
    dst: CvMat,
    alpha: number,
    beta: number,
    normType: number,
  ) => void;

  /* Morphological operations */
  getStructuringElement: (shape: number, ksize: CvSize) => CvMat;
  morphologyEx: (src: CvMat, dst: CvMat, op: number, kernel: CvMat) => void;

  /* Arithmetic */
  max: (src1: CvMat, src2: CvMat, dst: CvMat) => void;
  divide: (src1: CvMat, src2: CvMat, dst: CvMat, scale?: number) => void;

  /* Constants */
  COLOR_RGBA2GRAY: number;
  COLOR_GRAY2RGBA: number;
  COLOR_RGBA2RGB: number;
  COLOR_RGB2RGBA: number;
  COLOR_RGB2GRAY: number;
  COLOR_GRAY2RGB: number;
  COLOR_BGR2GRAY: number;
  COLOR_RGBA2BGR: number;
  COLOR_BGR2RGBA: number;
  COLOR_RGB2Lab: number;
  COLOR_Lab2RGB: number;
  RETR_EXTERNAL: number;
  CHAIN_APPROX_SIMPLE: number;
  CV_32FC2: number;
  CV_8U: number;
  CV_32F: number;
  THRESH_BINARY: number;
  ADAPTIVE_THRESH_GAUSSIAN_C: number;
  NORM_MINMAX: number;
  MORPH_CLOSE: number;
  MORPH_OPEN: number;
  MORPH_ELLIPSE: number;
}

export interface CvScalar {
  [index: number]: number;
}

export interface CvMat {
  rows: number;
  cols: number;
  data: Uint8Array;
  data32F: Float32Array;
  channels: () => number;
  type: () => number;
  size: () => CvSize;
  delete: () => void;
  clone: () => CvMat;
  roi: (rect: CvRect) => CvMat;
  copyTo: (dst: CvMat) => void;
  convertTo: (dst: CvMat, rtype: number, alpha?: number, beta?: number) => void;
  intPtr: (row: number, col: number) => number[];
  floatPtr: (row: number, col: number) => number[];
}

export interface CvMatVector {
  size: () => number;
  get: (index: number) => CvMat;
  push_back: (mat: CvMat) => void;
  delete: () => void;
}

export interface CvSize {
  width: number;
  height: number;
}

export interface CvRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

declare global {
  interface Window {
    cv: OpenCVModule;
  }
}
