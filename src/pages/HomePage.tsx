import { useNavigate } from 'react-router';
import { useScanStore } from '../store/scanStore';
import { Scan, ArrowRight, ImagePlus, ChevronRight } from 'lucide-react';
import { useRef, useCallback } from 'react';

/** Landing page — left-aligned asymmetric layout with bottom action sheet */
export function HomePage() {
  const navigate = useNavigate();
  const pages = useScanStore((s) => s.pages);
  const addPage = useScanStore((s) => s.addPage);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGalleryImport = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const url = URL.createObjectURL(file);
        addPage(url);
        navigate('/edit');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    },
    [addPage, navigate],
  );

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Top section — branding, left-aligned */}
      <div className="flex-1 flex flex-col justify-center px-7 pt-12">
        <div className="animate-fade-in">
          <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center mb-6">
            <Scan size={22} strokeWidth={1.5} className="text-black" />
          </div>

          <h1 className="text-3xl font-bold text-white tracking-tight leading-tight mb-2">
            Scan<br />documents<br />instantly.
          </h1>

          <p className="text-sm text-text-secondary max-w-[220px] leading-relaxed">
            No uploads, no cloud, no account. 100% on your device.
          </p>
        </div>
      </div>

      {/* Bottom action sheet — pinned to bottom */}
      <div className="shrink-0 px-5 pb-6 pt-4 space-y-3 animate-float-up">
        {/* Resume session card */}
        {pages.length > 0 && (
          <button
            onClick={() => navigate('/review')}
            className="
              w-full flex items-center justify-between
              px-5 py-4 rounded-2xl
              bg-surface-overlay border border-border-default
              active:scale-[0.98]
              transition-transform duration-[var(--duration-instant)]
            "
          >
            <div className="flex flex-col items-start gap-0.5">
              <span className="text-sm font-medium text-white">Continue editing</span>
              <span className="text-[11px] text-text-secondary">{pages.length} {pages.length === 1 ? 'page' : 'pages'} in progress</span>
            </div>
            <ChevronRight size={16} strokeWidth={2} className="text-text-tertiary" />
          </button>
        )}

        {/* Primary action — large, full width */}
        <button
          onClick={() => navigate('/scan')}
          className="
            w-full flex items-center justify-between
            h-14 px-6 rounded-2xl
            bg-white text-black font-semibold text-[15px]
            active:scale-[0.98]
            transition-transform duration-[var(--duration-instant)]
          "
        >
          Start Scanning
          <ArrowRight size={18} strokeWidth={2} />
        </button>

        {/* Secondary — inline text link */}
        <div className="flex justify-center">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 text-xs text-text-secondary hover:text-white transition-colors duration-[var(--duration-fast)] py-2 px-3"
          >
            <ImagePlus size={14} strokeWidth={1.5} />
            Import from gallery
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleGalleryImport}
        />

        {/* Privacy footer */}
        <p className="text-[10px] text-text-tertiary tracking-wider uppercase text-center pt-1">
          100% private · works offline
        </p>
      </div>
    </div>
  );
}
