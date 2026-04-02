import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router';
import { useScanStore } from '../store/scanStore';
import { ChevronLeft, Plus, Trash2, ArrowRight, Pencil } from 'lucide-react';

/** Review page — single large preview + horizontal thumbnail strip */
export function ReviewPage() {
  const navigate = useNavigate();
  const pages = useScanStore((s) => s.pages);
  const setCurrentPage = useScanStore((s) => s.setCurrentPage);
  const removePage = useScanStore((s) => s.removePage);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const handleEditPage = useCallback(
    (index: number) => {
      setCurrentPage(index);
      navigate('/edit');
    },
    [setCurrentPage, navigate],
  );

  const handleExport = useCallback(() => {
    navigate('/export');
  }, [navigate]);

  if (pages.length === 0) {
    navigate('/', { replace: true });
    return null;
  }

  const currentPage = pages[selectedIndex] ?? pages[0];
  const previewUrl = currentPage
    ? (currentPage.filteredUrl ?? currentPage.croppedUrl ?? currentPage.originalUrl)
    : '';

  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-black">
      {/* Floating top bar */}
      <div className="shrink-0 flex items-center justify-between px-3 pt-3 z-20">
        <button
          onClick={() => navigate('/')}
          aria-label="Go back"
          className="flex items-center gap-0.5 h-8 pl-1.5 pr-3 rounded-full bg-surface-overlay/70 backdrop-blur-xl border border-border-subtle text-white text-xs font-medium active:scale-[0.96] transition-transform duration-[var(--duration-instant)]"
        >
          <ChevronLeft size={16} strokeWidth={2} />
          Back
        </button>
        <span className="text-xs text-text-secondary font-medium">
          {selectedIndex + 1} / {pages.length}
        </span>
        <button
          onClick={() => currentPage && removePage(currentPage.id)}
          aria-label="Delete current page"
          className="flex items-center h-8 px-2.5 rounded-full bg-surface-overlay/70 backdrop-blur-xl border border-border-subtle text-text-secondary text-xs active:scale-[0.96] transition-transform duration-[var(--duration-instant)]"
        >
          <Trash2 size={13} strokeWidth={1.75} />
        </button>
      </div>

      {/* Large preview area */}
      <div className="flex-1 min-h-0 flex items-center justify-center p-5">
        <button
          onClick={() => handleEditPage(selectedIndex)}
          className="relative max-w-full max-h-full active:scale-[0.99] transition-transform duration-[var(--duration-instant)]"
          aria-label={`Edit page ${selectedIndex + 1}`}
        >
          <img
            src={previewUrl}
            alt={`Page ${selectedIndex + 1}`}
            className="max-w-full max-h-full object-contain rounded-xl"
          />
          {/* Edit badge */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 h-7 px-3 rounded-full bg-white text-black text-[11px] font-semibold">
            <Pencil size={11} strokeWidth={2} />
            Edit
          </div>
        </button>
      </div>

      {/* Horizontal thumbnail strip */}
      <div className="shrink-0 border-t border-border-subtle bg-surface-raised">
        <div className="flex items-center gap-2 px-4 py-3 overflow-x-auto scrollbar-thin">
          {pages.map((page, index) => {
            const thumbUrl = page.filteredUrl ?? page.croppedUrl ?? page.originalUrl;
            return (
              <button
                key={page.id}
                onClick={() => setSelectedIndex(index)}
                className={`
                  shrink-0 w-12 h-16 rounded-lg overflow-hidden
                  transition-[outline,opacity] duration-[var(--duration-fast)]
                  ${selectedIndex === index
                    ? 'outline outline-2 outline-white opacity-100'
                    : 'opacity-50 hover:opacity-80'}
                `}
                aria-label={`Preview page ${index + 1}`}
              >
                <img
                  src={thumbUrl}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}

          {/* Add page button */}
          <button
            onClick={() => navigate('/scan')}
            className="shrink-0 w-12 h-16 rounded-lg border border-dashed border-border-strong flex items-center justify-center text-text-tertiary hover:text-text-secondary transition-colors duration-[var(--duration-fast)]"
            aria-label="Add another page"
          >
            <Plus size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Bottom export bar */}
      <div className="shrink-0 flex justify-center px-5 pb-5 pt-2 pb-safe bg-surface-raised">
        <button
          onClick={handleExport}
          className="
            w-full flex items-center justify-between
            h-12 px-6 rounded-2xl
            bg-white text-black font-semibold text-sm
            active:scale-[0.98]
            transition-transform duration-[var(--duration-instant)]
          "
        >
          Export {pages.length} {pages.length === 1 ? 'page' : 'pages'}
          <ArrowRight size={16} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
