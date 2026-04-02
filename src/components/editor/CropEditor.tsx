import { useRef, useState, useCallback, useEffect } from 'react';
import type { Quadrilateral } from '../../types/scan';
import { loadImage } from '../../lib/utils/imageUtils';

interface CropEditorProps {
  imageUrl: string;
  initialCorners: Quadrilateral | null;
  onCornersChange: (corners: Quadrilateral) => void;
}

const TOUCH_TARGET_RADIUS = 24;
const MAGNIFIER_SIZE = 160;
const MAGNIFIER_ZOOM = 2.5;
const BRACKET_LEN = 20;

/**
 * Draggable 4-corner crop editor with a DOM-based magnifier.
 * The magnifier floats in a fixed position opposite the dragged corner.
 */
export function CropEditor({ imageUrl, initialCorners, onCornersChange }: CropEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const magCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    loadImage(imageUrl).then(setImageEl).catch(() => {
      // Image failed to load (e.g., revoked blob URL)
    });
  }, [imageUrl]);

  // Draw the crop overlay on the main canvas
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

    // Draw crop mask
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(0, 0, w, h);

    // Clip and show the crop area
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
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pts[0]!.x * w, pts[0]!.y * h);
    for (let i = 1; i < 4; i++) {
      ctx.lineTo(pts[i]!.x * w, pts[i]!.y * h);
    }
    ctx.closePath();
    ctx.stroke();

    // Draw corner L-brackets
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';

    for (let i = 0; i < 4; i++) {
      const curr = pts[i]!;
      const prev = pts[(i + 3) % 4]!;
      const next = pts[(i + 1) % 4]!;

      const cx = curr.x * w;
      const cy = curr.y * h;

      const toPrevX = prev.x * w - cx;
      const toPrevY = prev.y * h - cy;
      const prevLen = Math.sqrt(toPrevX * toPrevX + toPrevY * toPrevY);
      const bracketPrevX = cx + (toPrevX / prevLen) * BRACKET_LEN;
      const bracketPrevY = cy + (toPrevY / prevLen) * BRACKET_LEN;

      const toNextX = next.x * w - cx;
      const toNextY = next.y * h - cy;
      const nextLen = Math.sqrt(toNextX * toNextX + toNextY * toNextY);
      const bracketNextX = cx + (toNextX / nextLen) * BRACKET_LEN;
      const bracketNextY = cy + (toNextY / nextLen) * BRACKET_LEN;

      ctx.beginPath();
      ctx.moveTo(bracketPrevX, bracketPrevY);
      ctx.lineTo(cx, cy);
      ctx.lineTo(bracketNextX, bracketNextY);
      ctx.stroke();
    }

    // Draw corner dots
    for (const p of pts) {
      const isActive = dragging && corners[dragging].x === p.x && corners[dragging].y === p.y;
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, isActive ? 8 : 5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      if (isActive) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 8;
        ctx.stroke();
      }
    }
  }, [imageEl, corners, dragging]);

  // Draw magnifier content on separate canvas
  useEffect(() => {
    const magCanvas = magCanvasRef.current;
    if (!magCanvas || !imageEl || !dragging) return;

    const dpr = window.devicePixelRatio || 1;
    const size = MAGNIFIER_SIZE * dpr;
    magCanvas.width = size;
    magCanvas.height = size;

    const ctx = magCanvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);

    const dp = corners[dragging];
    const imgX = dp.x * imageEl.width;
    const imgY = dp.y * imageEl.height;

    // How many source pixels to show in the magnifier
    const srcSize = MAGNIFIER_SIZE / MAGNIFIER_ZOOM;

    // Clip to circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(MAGNIFIER_SIZE / 2, MAGNIFIER_SIZE / 2, MAGNIFIER_SIZE / 2, 0, Math.PI * 2);
    ctx.clip();

    // Dark background for edges
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, MAGNIFIER_SIZE, MAGNIFIER_SIZE);

    // Draw zoomed image
    ctx.drawImage(
      imageEl,
      imgX - srcSize / 2,
      imgY - srcSize / 2,
      srcSize,
      srcSize,
      0,
      0,
      MAGNIFIER_SIZE,
      MAGNIFIER_SIZE,
    );

    ctx.restore();

    // Crosshair
    const mid = MAGNIFIER_SIZE / 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(mid - 14, mid);
    ctx.lineTo(mid - 4, mid);
    ctx.moveTo(mid + 4, mid);
    ctx.lineTo(mid + 14, mid);
    ctx.moveTo(mid, mid - 14);
    ctx.lineTo(mid, mid - 4);
    ctx.moveTo(mid, mid + 4);
    ctx.lineTo(mid, mid + 14);
    ctx.stroke();

    // Center dot
    ctx.beginPath();
    ctx.arc(mid, mid, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }, [imageEl, corners, dragging]);

  // Determine magnifier position — fixed at opposite corner of container
  const getMagPosition = useCallback((): { top: number; left: number } => {
    if (!dragging) return { top: 12, left: 12 };
    const dp = corners[dragging];
    // Place magnifier on the opposite side from the dragged corner
    const isLeft = dp.x < 0.5;
    const isTop = dp.y < 0.5;
    return {
      top: isTop ? -1 : 12,   // -1 = bottom, 12 = top
      left: isLeft ? -1 : 12, // -1 = right, 12 = left
    };
  }, [dragging, corners]);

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

  const magPos = getMagPosition();

  return (
    <div ref={containerRef} className="flex-1 flex items-center justify-center p-3 bg-black overflow-hidden relative">
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-full touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      />

      {/* DOM magnifier — positioned opposite the dragged corner */}
      {dragging && (
        <div
          className="absolute z-30 pointer-events-none animate-scale-in"
          style={{
            width: MAGNIFIER_SIZE,
            height: MAGNIFIER_SIZE,
            ...(magPos.top >= 0 ? { top: magPos.top } : { bottom: 12 }),
            ...(magPos.left >= 0 ? { left: magPos.left } : { right: 12 }),
          }}
        >
          <div className="w-full h-full rounded-full overflow-hidden border-2 border-white/50 shadow-[0_0_30px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.1)]">
            <canvas
              ref={magCanvasRef}
              className="w-full h-full"
              style={{ width: MAGNIFIER_SIZE, height: MAGNIFIER_SIZE }}
            />
          </div>
          {/* Label */}
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] text-white/50 font-mono">
            {Math.round(corners[dragging].x * 100)}%, {Math.round(corners[dragging].y * 100)}%
          </div>
        </div>
      )}
    </div>
  );
}
