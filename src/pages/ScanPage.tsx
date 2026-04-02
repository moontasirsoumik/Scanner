import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useScanStore } from '../store/scanStore';
import { CameraView } from '../components/camera/CameraView';
import { ChevronLeft } from 'lucide-react';

/** Camera capture page — fully immersive, floating controls */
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
    <div className="flex flex-col flex-1 overflow-hidden relative">
      <CameraView onCapture={handleCapture} />

      {/* Floating top bar */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-3 pt-3">
        <button
          onClick={() => navigate('/')}
          aria-label="Go back"
          className="flex items-center gap-0.5 h-8 pl-1.5 pr-3 rounded-full bg-black/50 backdrop-blur-lg text-white text-xs font-medium active:scale-[0.96] transition-transform duration-[var(--duration-instant)]"
        >
          <ChevronLeft size={16} strokeWidth={2} />
          Back
        </button>

        {pages.length > 0 && (
          <button
            onClick={() => navigate('/review')}
            className="
              h-8 px-3.5 rounded-full
              bg-white text-black
              text-xs font-semibold
              active:scale-[0.96]
              transition-transform duration-[var(--duration-instant)]
            "
            aria-label={`View ${pages.length} scanned pages`}
          >
            {pages.length} {pages.length === 1 ? 'page' : 'pages'}
          </button>
        )}
      </div>
    </div>
  );
}
