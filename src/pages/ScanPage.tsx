import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useScanStore } from '../store/scanStore';
import { CameraView } from '../components/camera/CameraView';

/** Home page: camera capture with edge detection */
export function ScanPage() {
  const navigate = useNavigate();
  const addPage = useScanStore((s) => s.addPage);
  const pages = useScanStore((s) => s.pages);

  const handleCapture = useCallback(
    (imageUrl: string) => {
      addPage(imageUrl);
      navigate('/edit');
    },
    [addPage, navigate],
  );

  return (
    <div className="flex flex-col flex-1">
      {/* Scan count indicator */}
      {pages.length > 0 && (
        <button
          onClick={() => navigate('/review')}
          className="
            absolute top-3 right-3 z-10
            bg-accent text-accent-text
            rounded-full px-3 py-1 text-sm font-medium
            active:scale-[0.95]
            transition-transform duration-[75ms] ease-[var(--ease-out-expo)]
          "
          aria-label={`View ${pages.length} scanned pages`}
        >
          {pages.length} {pages.length === 1 ? 'page' : 'pages'}
        </button>
      )}

      <CameraView onCapture={handleCapture} />
    </div>
  );
}
