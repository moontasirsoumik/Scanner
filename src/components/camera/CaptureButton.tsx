import type { DetectionStatus } from '../../types/scan';

interface CaptureButtonProps {
  onCapture: () => void;
  status: DetectionStatus;
  disabled?: boolean;
}

/**
 * The hero capture button with amber ring and auto-capture progress arc.
 * 68px outer ring, 56px inner circle.
 */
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
        active:scale-[0.96]
        transition-transform duration-[75ms] ease-[var(--ease-out-expo)]
        disabled:opacity-40 disabled:pointer-events-none
        focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent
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
          stroke={isLocked ? '#E8A634' : '#F0EDE680'}
          strokeWidth="3"
          className={isLocked ? 'animate-pulse-ring' : ''}
        />
      </svg>

      {/* Inner capture circle */}
      <div
        className={`
          w-14 h-14 rounded-full
          transition-colors duration-[150ms] ease-[var(--ease-out-expo)]
          ${isLocked ? 'bg-accent' : 'bg-text-primary'}
        `}
      />
    </button>
  );
}
