interface ProgressBarProps {
  progress: number;
  label?: string;
}

export function ProgressBar({ progress, label }: ProgressBarProps) {
  const percent = Math.round(Math.min(100, Math.max(0, progress * 100)));

  return (
    <div className="w-full">
      {label && (
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-text-tertiary">{label}</span>
          <span className="text-xs font-mono text-text-tertiary">{percent}%</span>
        </div>
      )}
      <div className="h-0.5 w-full bg-white/6 rounded-full overflow-hidden">
        <div
          className="h-full bg-white rounded-full transition-[width] duration-[var(--duration-normal)] ease-[var(--ease-out-expo)]"
          style={{ width: `${percent}%` }}
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}
