import type { Quadrilateral, DetectionStatus } from '../../types/scan';

interface EdgeOverlayProps {
  corners: Quadrilateral | null;
  status: DetectionStatus;
  width: number;
  height: number;
}

const STATUS_COLORS: Record<DetectionStatus, string> = {
  searching: 'transparent',
  unstable: '#FBBF24',
  locked: '#E8A634',
};

/**
 * SVG overlay that visualizes detected document edges on the camera feed.
 * Amber glow when locked, yellow when unstable, invisible when searching.
 */
export function EdgeOverlay({ corners, status, width, height }: EdgeOverlayProps) {
  if (!corners || status === 'searching') return null;

  const color = STATUS_COLORS[status];
  const points = [
    corners.topLeft,
    corners.topRight,
    corners.bottomRight,
    corners.bottomLeft,
  ]
    .map((p) => `${p.x * width},${p.y * height}`)
    .join(' ');

  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <filter id="edge-glow">
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      {/* Glow layer */}
      <polygon
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeOpacity="0.4"
        filter="url(#edge-glow)"
      />

      {/* Sharp edge line */}
      <polygon
        points={points}
        fill={`${color}10`}
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
        className={status === 'locked' ? 'animate-pulse-ring' : ''}
      />

      {/* Corner dots */}
      {[corners.topLeft, corners.topRight, corners.bottomRight, corners.bottomLeft].map(
        (p, i) => (
          <circle
            key={i}
            cx={p.x * width}
            cy={p.y * height}
            r="6"
            fill={color}
            stroke="white"
            strokeWidth="2"
          />
        ),
      )}
    </svg>
  );
}
