import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  label: string;
  size?: number;
}

export function Spinner({ label, size = 16 }: SpinnerProps) {
  return (
    <div className="flex items-center gap-2.5 text-text-secondary" role="status">
      <Loader2 size={size} strokeWidth={1.5} className="animate-spin text-white/60" />
      <span className="text-xs">{label}</span>
    </div>
  );
}
