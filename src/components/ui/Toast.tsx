import * as ToastPrimitive from '@radix-ui/react-toast';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';

const ICON_SIZE = 20;
const ICON_STROKE = 1.75;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const message = useUiStore((s) => s.toastMessage);
  const dismiss = useUiStore((s) => s.dismissToast);

  return (
    <ToastPrimitive.Provider swipeDirection="down">
      {children}
      {message && (
        <ToastPrimitive.Root
          open={!!message}
          onOpenChange={(open) => { if (!open) dismiss(); }}
          className="
            fixed bottom-4 left-4 right-4 z-50
            bg-surface-overlay/90 backdrop-blur-2xl
            border border-border-default rounded-xl
            px-4 py-3 flex items-center gap-3
            shadow-lg
            data-[state=open]:animate-[slideUp_250ms_var(--ease-out-expo)]
            data-[state=closed]:animate-[fadeOut_150ms_var(--ease-in-quint)]
          "
        >
          <Info size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-info shrink-0" />
          <ToastPrimitive.Description className="text-sm text-text-primary flex-1">
            {message}
          </ToastPrimitive.Description>
          <ToastPrimitive.Close aria-label="Dismiss notification">
            <X size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-text-tertiary hover:text-text-primary" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Root>
      )}
      <ToastPrimitive.Viewport />
    </ToastPrimitive.Provider>
  );
}

export { CheckCircle, AlertCircle, Info };
