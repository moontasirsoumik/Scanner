import { ArrowLeft } from 'lucide-react';
import { IconButton } from '../ui/IconButton';

interface PageHeaderProps {
  title: string;
  onBack?: () => void;
  action?: React.ReactNode;
}

/** Minimal top bar: back arrow + title + optional action */
export function PageHeader({ title, onBack, action }: PageHeaderProps) {
  return (
    <header className="h-11 flex items-center px-4 gap-3 bg-surface-root border-b border-border-subtle shrink-0">
      {onBack && (
        <IconButton aria-label="Go back" size="sm" onClick={onBack}>
          <ArrowLeft size={20} strokeWidth={1.75} />
        </IconButton>
      )}
      <h1 className="flex-1 text-base font-medium font-display truncate">{title}</h1>
      {action}
    </header>
  );
}
