/** A single scanned page in the scan session */
export interface ScanPage {
  id: string;
  /** Original captured image as object URL */
  originalUrl: string;
  /** Cropped + perspective-corrected image as object URL */
  croppedUrl: string | null;
  /** Filtered image as object URL (final output) */
  filteredUrl: string | null;
  /** Detected document corners (normalized 0–1 coordinates) */
  corners: Quadrilateral | null;
  /** Currently applied filter */
  filter: FilterType;
  /** OCR text result for this page */
  ocrText: string | null;
  /** Rotation applied (degrees, multiple of 90) */
  rotation: 0 | 90 | 180 | 270;
}

/** Four corners of a detected document (normalized 0–1 relative to image dimensions) */
export interface Quadrilateral {
  topLeft: Point;
  topRight: Point;
  bottomRight: Point;
  bottomLeft: Point;
}

export interface Point {
  x: number;
  y: number;
}

export type FilterType = 'original' | 'document' | 'bw' | 'photo' | 'enhance';

/** Edge detection state for camera overlay */
export type DetectionStatus = 'searching' | 'unstable' | 'locked';

/** Export format options */
export type ExportFormat = 'pdf' | 'jpg';

export interface ExportOptions {
  format: ExportFormat;
  quality: 'high' | 'medium' | 'low';
  includeOcr: boolean;
}

/** OCR processing state */
export type OcrStatus =
  | { state: 'idle' }
  | { state: 'loading' }
  | { state: 'recognizing'; progress: number }
  | { state: 'done'; text: string }
  | { state: 'error'; message: string };
