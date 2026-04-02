import { useRef, useState, useCallback } from 'react';

interface ZoomableImageProps {
  src: string;
  alt: string;
  /** Optional overlay content rendered at the same scale as the image */
  children?: React.ReactNode;
  className?: string;
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;

/**
 * Pinch-to-zoom image container. UI chrome around this component
 * remains unaffected. Supports pinch zoom, pan when zoomed, and
 * double-tap to reset.
 *
 * To reset zoom when the image changes, provide a unique `key` prop
 * from the parent (e.g., `key={src}`).
 */
export function ZoomableImage({ src, alt, children, className = '' }: ZoomableImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });

  // Track gesture state without causing re-renders
  const gestureRef = useRef({
    initialDistance: 0,
    initialScale: 1,
    isPinching: false,
    isPanning: false,
    lastTap: 0,
    panStart: { x: 0, y: 0 },
    translateStart: { x: 0, y: 0 },
  });

  const clampTranslate = useCallback(
    (tx: number, ty: number, s: number) => {
      if (s <= 1) return { x: 0, y: 0 };
      const container = containerRef.current;
      if (!container) return { x: tx, y: ty };
      const rect = container.getBoundingClientRect();
      const maxX = (rect.width * (s - 1)) / 2;
      const maxY = (rect.height * (s - 1)) / 2;
      return {
        x: Math.max(-maxX, Math.min(maxX, tx)),
        y: Math.max(-maxY, Math.min(maxY, ty)),
      };
    },
    [],
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      const g = gestureRef.current;

      if (e.touches.length === 2) {
        // Pinch start
        const dx = e.touches[0]!.clientX - e.touches[1]!.clientX;
        const dy = e.touches[0]!.clientY - e.touches[1]!.clientY;
        g.initialDistance = Math.sqrt(dx * dx + dy * dy);
        g.initialScale = scale;
        g.isPinching = true;
        g.isPanning = false;
      } else if (e.touches.length === 1) {
        // Check for double-tap
        const now = Date.now();
        if (now - g.lastTap < 300) {
          // Double-tap: toggle zoom
          if (scale > 1.1) {
            setScale(1);
            setTranslate({ x: 0, y: 0 });
          } else {
            setScale(2.5);
            setTranslate({ x: 0, y: 0 });
          }
          g.lastTap = 0;
          return;
        }
        g.lastTap = now;

        // Pan start (only when zoomed)
        if (scale > 1.05) {
          g.isPanning = true;
          g.panStart = { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY };
          g.translateStart = { ...translate };
        }
      }
    },
    [scale, translate],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      const g = gestureRef.current;

      if (g.isPinching && e.touches.length === 2) {
        const dx = e.touches[0]!.clientX - e.touches[1]!.clientX;
        const dy = e.touches[0]!.clientY - e.touches[1]!.clientY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, g.initialScale * (distance / g.initialDistance)));
        setScale(newScale);
        if (newScale <= 1) {
          setTranslate({ x: 0, y: 0 });
        }
      } else if (g.isPanning && e.touches.length === 1) {
        const dx = e.touches[0]!.clientX - g.panStart.x;
        const dy = e.touches[0]!.clientY - g.panStart.y;
        const newTranslate = clampTranslate(
          g.translateStart.x + dx,
          g.translateStart.y + dy,
          scale,
        );
        setTranslate(newTranslate);
      }
    },
    [scale, clampTranslate],
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const g = gestureRef.current;
      if (e.touches.length < 2) {
        g.isPinching = false;
      }
      if (e.touches.length === 0) {
        g.isPanning = false;
        // Snap back to 1x if nearly there
        if (scale < 1.05) {
          setScale(1);
          setTranslate({ x: 0, y: 0 });
        }
      }
    },
    [scale],
  );

  return (
    <div
      ref={containerRef}
      className={`flex items-center justify-center overflow-hidden touch-none ${className}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="relative max-w-full max-h-full transition-transform duration-75 ease-out will-change-transform"
        style={{
          transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})`,
        }}
      >
        <img
          src={src}
          alt={alt}
          className="block max-w-full max-h-full object-contain rounded-lg select-none"
          draggable={false}
        />
        {children}
      </div>
    </div>
  );
}
