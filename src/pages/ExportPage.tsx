import { useNavigate } from 'react-router';
import { useScanStore } from '../store/scanStore';
import { ExportDialog } from '../components/export/ExportDialog';
import { useEffect } from 'react';
import { ChevronLeft } from 'lucide-react';

/** Export page — document preview with bottom sheet export options */
export function ExportPage() {
  const navigate = useNavigate();
  const pages = useScanStore((s) => s.pages);

  useEffect(() => {
    if (pages.length === 0) navigate('/', { replace: true });
  }, [pages.length, navigate]);

  if (pages.length === 0) return null;

  const firstPage = pages[0]!;
  const previewUrl = firstPage.filteredUrl ?? firstPage.croppedUrl ?? firstPage.originalUrl;

  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-black">
      {/* Floating back */}
      <div className="shrink-0 px-3 pt-3 z-20">
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="flex items-center gap-0.5 h-8 pl-1.5 pr-3 rounded-full bg-surface-overlay/70 backdrop-blur-xl border border-border-subtle text-white text-xs font-medium active:scale-[0.96] transition-transform duration-[var(--duration-instant)]"
        >
          <ChevronLeft size={16} strokeWidth={2} />
          Back
        </button>
      </div>

      {/* Document preview */}
      <div className="flex-1 min-h-0 flex items-center justify-center p-6">
        <img
          src={previewUrl}
          alt="Document preview"
          className="max-w-full max-h-full object-contain rounded-xl opacity-60"
        />
      </div>

      {/* Bottom sheet export area */}
      <ExportDialog />
    </div>
  );
}
