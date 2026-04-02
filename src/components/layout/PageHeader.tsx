import { ChevronLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  onBack?: () => void;
  action?: React.ReactNode;
}

/** Floating transparent header — overlays content, no solid background */
export function PageHeader({ title, onBack, action }: PageHeaderProps) {
  return (
    <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-3 pt-3 pb-2 pointer-events-none">
      {onBack ? (
        <button
          onClick={onBack}
          aria-label="Go back"
          className="pointer-events-auto flex items-center gap-0.5 h-8 pl-1.5 pr-3 rounded-full bg-surface-overlay/70 backdrop-blur-xl border border-border-subtle text-text-primary text-xs font-medium active:scale-[0.96] transition-transform duration-[var(--duration-instant)]"
        >
          <ChevronLeft size={16} strokeWidth={2} />
          <span className="sr-only">{title}</span>
          Back
        </button>
      ) : (
        <div />
      )}
      {action && <div className="pointer-events-auto">{action}</div>}
    </header>
  );
}
