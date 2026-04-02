import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  label: string;
  size?: number;
}

export function Spinner({ label, size = 20 }: SpinnerProps) {
  return (
    <div className="flex items-center gap-3 text-text-secondary" role="status">
      <Loader2 size={size} strokeWidth={1.75} className="animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
