import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useScanStore } from '../store/scanStore';
import { useOpenCV } from '../hooks/useOpenCV';
import { PageHeader } from '../components/layout/PageHeader';
import { CropEditor } from '../components/editor/CropEditor';
import { FilterPanel } from '../components/editor/FilterPanel';
import { RotateControls } from '../components/editor/RotateControls';
import { OcrPanel } from '../components/ocr/OcrPanel';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { correctPerspective } from '../lib/opencv/perspectiveCorrection';
import { applyFilter } from '../lib/opencv/imageFilters';
import { loadImage, imageToCanvas, canvasToObjectUrl, rotateCanvas } from '../lib/utils/imageUtils';
import type { Quadrilateral, FilterType } from '../types/scan';
import { Check } from 'lucide-react';

type EditTab = 'crop' | 'filter' | 'ocr';

/** Editor page: crop, filter, rotate, OCR for a single page */
export function EditPage() {
  const navigate = useNavigate();
  const pages = useScanStore((s) => s.pages);
  const currentIndex = useScanStore((s) => s.currentPageIndex);
  const updatePageCorners = useScanStore((s) => s.updatePageCorners);
  const updatePageCropped = useScanStore((s) => s.updatePageCropped);
  const updatePageFiltered = useScanStore((s) => s.updatePageFiltered);
  const updatePageFilter = useScanStore((s) => s.updatePageFilter);
  const updatePageRotation = useScanStore((s) => s.updatePageRotation);

  const { isLoaded: isOpenCVReady, load: loadCV } = useOpenCV();
  const [tab, setTab] = useState<EditTab>('crop');
  const [isProcessing, setIsProcessing] = useState(false);

  const page = pages[currentIndex];

  useEffect(() => {
    loadCV();
  }, [loadCV]);

  // Redirect if no pages
  useEffect(() => {
    if (!page) navigate('/', { replace: true });
  }, [page, navigate]);

  const handleCornersChange = useCallback(
    (corners: Quadrilateral) => {
      if (page) updatePageCorners(page.id, corners);
    },
    [page, updatePageCorners],
  );

  const handleFilterChange = useCallback(
    async (filter: FilterType) => {
      if (!page || !isOpenCVReady) return;
      updatePageFilter(page.id, filter);

      setIsProcessing(true);
      try {
        const sourceUrl = page.croppedUrl ?? page.originalUrl;
        const img = await loadImage(sourceUrl);
        const canvas = imageToCanvas(img);
        const filtered = applyFilter(canvas, filter);
        const rotated = rotateCanvas(filtered, page.rotation);
        const url = await canvasToObjectUrl(rotated);
        updatePageFiltered(page.id, url);
      } finally {
        setIsProcessing(false);
      }
    },
    [page, isOpenCVReady, updatePageFilter, updatePageFiltered],
  );

  const handleRotate = useCallback(
    async (rotation: 0 | 90 | 180 | 270) => {
      if (!page) return;
      updatePageRotation(page.id, rotation);

      setIsProcessing(true);
      try {
        const sourceUrl = page.croppedUrl ?? page.originalUrl;
        const img = await loadImage(sourceUrl);
        const canvas = imageToCanvas(img);
        const filtered = isOpenCVReady ? applyFilter(canvas, page.filter) : canvas;
        const rotated = rotateCanvas(filtered, rotation);
        const url = await canvasToObjectUrl(rotated);
        updatePageFiltered(page.id, url);
      } finally {
        setIsProcessing(false);
      }
    },
    [page, isOpenCVReady, updatePageRotation, updatePageFiltered],
  );

  const handleApplyCrop = useCallback(async () => {
    if (!page?.corners || !isOpenCVReady) return;

    setIsProcessing(true);
    try {
      const img = await loadImage(page.originalUrl);
      const canvas = imageToCanvas(img);
      const corrected = correctPerspective(canvas, page.corners);
      const url = await canvasToObjectUrl(corrected);
      updatePageCropped(page.id, url);

      // Apply current filter to the cropped image
      const cropped = await loadImage(url);
      const croppedCanvas = imageToCanvas(cropped);
      const filtered = applyFilter(croppedCanvas, page.filter);
      const rotated = rotateCanvas(filtered, page.rotation);
      const filteredUrl = await canvasToObjectUrl(rotated);
      updatePageFiltered(page.id, filteredUrl);

      setTab('filter');
    } finally {
      setIsProcessing(false);
    }
  }, [page, isOpenCVReady, updatePageCropped, updatePageFiltered]);

  const handleDone = useCallback(() => {
    if (pages.length > 1) {
      navigate('/review');
    } else {
      navigate('/export');
    }
  }, [pages.length, navigate]);

  if (!page) return null;

  const previewUrl = page.filteredUrl ?? page.croppedUrl ?? page.originalUrl;

  return (
    <div className="flex flex-col flex-1">
      <PageHeader
        title={`Edit Page ${currentIndex + 1}`}
        onBack={() => navigate(-1)}
        action={
          <Button variant="primary" size="sm" onClick={handleDone} className="gap-1.5">
            <Check size={16} strokeWidth={1.75} />
            Done
          </Button>
        }
      />

      {/* Tab selector */}
      <div className="flex border-b border-border-subtle">
        {(['crop', 'filter', 'ocr'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`
              flex-1 py-2.5 text-sm font-medium capitalize
              border-b-2 transition-colors duration-[150ms]
              ${tab === t
                ? 'border-accent text-accent'
                : 'border-transparent text-text-tertiary hover:text-text-secondary'}
            `}
          >
            {t === 'ocr' ? 'OCR' : t}
          </button>
        ))}
      </div>

      {/* Content area */}
      {isProcessing && (
        <div className="flex items-center justify-center p-6">
          <Spinner label="Processing..." />
        </div>
      )}

      {!isProcessing && tab === 'crop' && (
        <>
          <CropEditor
            imageUrl={page.originalUrl}
            initialCorners={page.corners}
            onCornersChange={handleCornersChange}
          />
          <div className="p-4 border-t border-border-subtle flex items-center justify-between">
            <RotateControls rotation={page.rotation} onRotate={handleRotate} />
            {isOpenCVReady && (
              <Button variant="primary" size="sm" onClick={handleApplyCrop} className="gap-1.5">
                <Check size={16} strokeWidth={1.75} />
                Apply Crop
              </Button>
            )}
          </div>
        </>
      )}

      {!isProcessing && tab === 'filter' && (
        <>
          <div className="flex-1 flex items-center justify-center p-4 bg-surface-root">
            <img
              src={previewUrl}
              alt="Filtered preview"
              className="max-w-full max-h-full object-contain rounded-lg"
            />
          </div>
          <FilterPanel
            imageUrl={page.croppedUrl ?? page.originalUrl}
            currentFilter={page.filter}
            onFilterChange={handleFilterChange}
            isOpenCVReady={isOpenCVReady}
          />
        </>
      )}

      {!isProcessing && tab === 'ocr' && <OcrPanel pageId={page.id} />}
    </div>
  );
}
