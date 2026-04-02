import * as ToastPrimitive from '@radix-ui/react-toast';
import { X } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';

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
            fixed bottom-5 left-4 right-4 z-50
            bg-white text-black
            rounded-2xl
            px-4 py-3 flex items-center gap-3
            data-[state=open]:animate-slide-up
            data-[state=closed]:animate-[fade-out_150ms_var(--ease-in-quint)]
          "
        >
          <ToastPrimitive.Description className="text-xs font-medium flex-1">
            {message}
          </ToastPrimitive.Description>
          <ToastPrimitive.Close aria-label="Dismiss notification" className="shrink-0 p-0.5 rounded-full hover:bg-black/10">
            <X size={14} strokeWidth={2} className="text-black/50" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Root>
      )}
      <ToastPrimitive.Viewport />
    </ToastPrimitive.Provider>
  );
}
