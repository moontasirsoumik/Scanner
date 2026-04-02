import { useRef, useState, useCallback, useEffect } from 'react';
import type { Quadrilateral } from '../../types/scan';
import { loadImage } from '../../lib/utils/imageUtils';

interface CropEditorProps {
  imageUrl: string;
  initialCorners: Quadrilateral | null;
  onCornersChange: (corners: Quadrilateral) => void;
}

const HANDLE_RADIUS = 10;
const TOUCH_TARGET_RADIUS = 24;

/**
 * Draggable 4-corner crop editor on a canvas.
 * Corners are normalized 0–1 relative to image dimensions.
 */
export function CropEditor({ imageUrl, initialCorners, onCornersChange }: CropEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [corners, setCorners] = useState<Quadrilateral>(
    initialCorners ?? {
      topLeft: { x: 0.05, y: 0.05 },
      topRight: { x: 0.95, y: 0.05 },
      bottomRight: { x: 0.95, y: 0.95 },
      bottomLeft: { x: 0.05, y: 0.95 },
    },
  );
  const [dragging, setDragging] = useState<keyof Quadrilateral | null>(null);
  const [imageEl, setImageEl] = useState<HTMLImageElement | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  // Load image
  useEffect(() => {
    loadImage(imageUrl).then(setImageEl);
  }, [imageUrl]);

  // Fit canvas to container and draw
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageEl) return;

    const container = canvas.parentElement;
    if (!container) return;

    const maxW = container.clientWidth;
    const maxH = container.clientHeight;
    const scale = Math.min(maxW / imageEl.width, maxH / imageEl.height);
    const w = Math.round(imageEl.width * scale);
    const h = Math.round(imageEl.height * scale);

    canvas.width = w;
    canvas.height = h;
    setCanvasSize({ width: w, height: h });

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw image
    ctx.drawImage(imageEl, 0, 0, w, h);

    // Draw crop mask (darken outside)
    ctx.fillStyle = 'rgba(12, 12, 14, 0.5)';
    ctx.fillRect(0, 0, w, h);

    // Cut out the crop area
    ctx.save();
    ctx.beginPath();
    const pts = [corners.topLeft, corners.topRight, corners.bottomRight, corners.bottomLeft];
    ctx.moveTo(pts[0]!.x * w, pts[0]!.y * h);
    for (let i = 1; i < 4; i++) {
      ctx.lineTo(pts[i]!.x * w, pts[i]!.y * h);
    }
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(imageEl, 0, 0, w, h);
    ctx.restore();

    // Draw edge lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pts[0]!.x * w, pts[0]!.y * h);
    for (let i = 1; i < 4; i++) {
      ctx.lineTo(pts[i]!.x * w, pts[i]!.y * h);
    }
    ctx.closePath();
    ctx.stroke();

    // Draw corner handles
    for (const p of pts) {
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, HANDLE_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }, [imageEl, corners]);

  const getCornerAtPoint = useCallback(
    (clientX: number, clientY: number): keyof Quadrilateral | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;

      const keys: (keyof Quadrilateral)[] = ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'];
      for (const key of keys) {
        const dx = corners[key].x - x;
        const dy = corners[key].y - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < TOUCH_TARGET_RADIUS / Math.min(canvasSize.width, canvasSize.height || 1)) {
          return key;
        }
      }
      return null;
    },
    [corners, canvasSize],
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      const corner = getCornerAtPoint(e.clientX, e.clientY);
      if (corner) {
        setDragging(corner);
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      }
    },
    [getCornerAtPoint],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

      setCorners((prev) => ({
        ...prev,
        [dragging]: { x, y },
      }));
    },
    [dragging],
  );

  const handlePointerUp = useCallback(() => {
    if (dragging) {
      setDragging(null);
      onCornersChange(corners);
    }
  }, [dragging, corners, onCornersChange]);

  return (
    <div className="flex-1 flex items-center justify-center p-4 bg-surface-root overflow-hidden">
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-full touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      />
    </div>
  );
}
