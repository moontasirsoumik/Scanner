import type { DetectionStatus } from '../../types/scan';

interface CaptureButtonProps {
  onCapture: () => void;
  status: DetectionStatus;
  disabled?: boolean;
}

/** Capture button — 68px outer ring, solid white when locked */
export function CaptureButton({ onCapture, status, disabled }: CaptureButtonProps) {
  const isLocked = status === 'locked';

  return (
    <button
      onClick={onCapture}
      disabled={disabled}
      aria-label="Capture document"
      className="
        relative w-[68px] h-[68px] rounded-full
        flex items-center justify-center
        active:scale-[0.93]
        transition-transform duration-[var(--duration-instant)] ease-[var(--ease-out-expo)]
        disabled:opacity-30 disabled:pointer-events-none
        focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white
      "
    >
      {/* Outer ring */}
      <svg
        className="absolute inset-0"
        viewBox="0 0 68 68"
        aria-hidden="true"
      >
        <circle
          cx="34"
          cy="34"
          r="32"
          fill="none"
          stroke={isLocked ? '#ffffff' : 'rgba(255,255,255,0.25)'}
          strokeWidth="2"
          className={isLocked ? 'animate-pulse-ring' : ''}
        />
      </svg>

      {/* Inner capture circle */}
      <div
        className={`
          w-[52px] h-[52px] rounded-full
          transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-expo)]
          ${isLocked ? 'bg-white' : 'bg-white/80'}
        `}
      />
    </button>
  );
}
