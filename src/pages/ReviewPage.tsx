import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useScanStore } from '../store/scanStore';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { IconButton } from '../components/ui/IconButton';
import { Plus, Trash2, ArrowRight } from 'lucide-react';

/** Review page: multi-page thumbnail grid with reorder and delete */
export function ReviewPage() {
  const navigate = useNavigate();
  const pages = useScanStore((s) => s.pages);
  const setCurrentPage = useScanStore((s) => s.setCurrentPage);
  const removePage = useScanStore((s) => s.removePage);

  const handleEditPage = useCallback(
    (index: number) => {
      setCurrentPage(index);
      navigate('/edit');
    },
    [setCurrentPage, navigate],
  );

  const handleAddPage = useCallback(() => {
    navigate('/');
  }, [navigate]);

  const handleExport = useCallback(() => {
    navigate('/export');
  }, [navigate]);

  if (pages.length === 0) {
    navigate('/', { replace: true });
    return null;
  }

  return (
    <div className="flex flex-col flex-1">
      <PageHeader
        title={`${pages.length} ${pages.length === 1 ? 'Page' : 'Pages'}`}
        onBack={() => navigate('/')}
        action={
          <Button variant="primary" size="sm" onClick={handleExport} className="gap-1.5">
            Export
            <ArrowRight size={16} strokeWidth={1.75} />
          </Button>
        }
      />

      {/* Thumbnail grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-3 gap-1">
          {pages.map((page, index) => {
            const thumbUrl = page.filteredUrl ?? page.croppedUrl ?? page.originalUrl;
            return (
              <div key={page.id} className="relative group">
                <button
                  onClick={() => handleEditPage(index)}
                  className="
                    w-full aspect-[3/4] rounded-lg overflow-hidden
                    bg-surface-sunken
                    focus-visible:outline-2 focus-visible:outline-accent
                    transition-transform duration-[150ms] ease-[var(--ease-out-expo)]
                    active:scale-[0.97]
                  "
                  aria-label={`Edit page ${index + 1}`}
                >
                  <img
                    src={thumbUrl}
                    alt={`Page ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>

                {/* Page number badge */}
                <span className="
                  absolute bottom-1.5 left-1.5
                  bg-surface-root/80 backdrop-blur-md
                  text-xs text-text-primary
                  rounded-md px-1.5 py-0.5
                ">
                  {index + 1}
                </span>

                {/* Delete button */}
                <IconButton
                  aria-label={`Delete page ${index + 1}`}
                  size="sm"
                  onClick={() => removePage(page.id)}
                  className="
                    absolute top-1 right-1
                    bg-surface-root/80 backdrop-blur-md
                    opacity-0 group-hover:opacity-100
                    transition-opacity duration-[150ms]
                  "
                >
                  <Trash2 size={14} strokeWidth={1.75} className="text-error" />
                </IconButton>
              </div>
            );
          })}

          {/* Add page button */}
          <button
            onClick={handleAddPage}
            className="
              w-full aspect-[3/4] rounded-lg
              border-2 border-dashed border-border-default
              flex flex-col items-center justify-center gap-2
              text-text-tertiary hover:text-text-secondary hover:border-border-strong
              transition-all duration-[150ms] ease-[var(--ease-out-expo)]
              focus-visible:outline-2 focus-visible:outline-accent
            "
            aria-label="Add another page"
          >
            <Plus size={24} strokeWidth={1.75} />
            <span className="text-xs">Add Page</span>
          </button>
        </div>
      </div>
    </div>
  );
}
