import type { Quadrilateral, DetectionStatus } from '../../types/scan';

interface EdgeOverlayProps {
  corners: Quadrilateral | null;
  status: DetectionStatus;
  width: number;
  height: number;
}

const STATUS_COLORS: Record<DetectionStatus, string> = {
  searching: 'transparent',
  unstable: '#888888',
  locked: '#ffffff',
};

/** SVG edge overlay — white glow when document locked */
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
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {/* Glow layer */}
      <polygon
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeOpacity="0.2"
        filter="url(#edge-glow)"
      />

      {/* Sharp edge line */}
      <polygon
        points={points}
        fill={`${color}06`}
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeOpacity="0.8"
      />

      {/* Corner dots */}
      {[corners.topLeft, corners.topRight, corners.bottomRight, corners.bottomLeft].map(
        (p, i) => (
          <circle
            key={i}
            cx={p.x * width}
            cy={p.y * height}
            r="5"
            fill={color}
            stroke="white"
            strokeWidth="1.5"
          />
        ),
      )}
    </svg>
  );
}
