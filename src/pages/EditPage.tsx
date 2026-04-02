import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useScanStore } from '../store/scanStore';
import { useOpenCV } from '../hooks/useOpenCV';
import { CropEditor } from '../components/editor/CropEditor';
import { FilterPanel } from '../components/editor/FilterPanel';
import { RotateControls } from '../components/editor/RotateControls';
import { OcrPanel } from '../components/ocr/OcrPanel';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { ZoomableImage } from '../components/ui/ZoomableImage';
import { correctPerspective } from '../lib/opencv/perspectiveCorrection';
import { applyFilter } from '../lib/opencv/imageFilters';
import { loadImage, imageToCanvas, canvasToObjectUrl, rotateCanvas } from '../lib/utils/imageUtils';
import type { Quadrilateral, FilterType } from '../types/scan';
import { ChevronLeft, Check, Crop, Palette, FileText } from 'lucide-react';

type EditTab = 'crop' | 'filter' | 'ocr';

/** Editor page — immersive full-bleed with floating nav + bottom tab pills */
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

  const TAB_CONFIG = [
    { key: 'crop' as const, icon: Crop, label: 'Crop' },
    { key: 'filter' as const, icon: Palette, label: 'Filter' },
    { key: 'ocr' as const, icon: FileText, label: 'OCR' },
  ];

  return (
    <div className="flex flex-col flex-1 overflow-hidden relative bg-black">
      {/* Floating top bar */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-3 pt-3 pointer-events-none">
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="pointer-events-auto flex items-center gap-0.5 h-8 pl-1.5 pr-3 rounded-full bg-black/50 backdrop-blur-lg text-white text-xs font-medium active:scale-[0.96] transition-transform duration-[var(--duration-instant)]"
        >
          <ChevronLeft size={16} strokeWidth={2} />
          Back
        </button>
        <Button
          variant="primary"
          size="sm"
          onClick={handleDone}
          className="pointer-events-auto"
        >
          <Check size={14} strokeWidth={2.5} />
          Done
        </Button>
      </div>

      {/* Content — fills remaining viewport */}
      {isProcessing && (
        <div className="flex-1 flex items-center justify-center">
          <Spinner label="Processing..." />
        </div>
      )}

      {!isProcessing && tab === 'crop' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="flex-1 min-h-0 overflow-hidden pt-12">
            <CropEditor
              imageUrl={page.originalUrl}
              initialCorners={page.corners}
              onCornersChange={handleCornersChange}
            />
          </div>
          <div className="shrink-0 px-4 py-2.5 flex items-center justify-between bg-black border-t border-border-subtle">
            <RotateControls rotation={page.rotation} onRotate={handleRotate} />
            {isOpenCVReady && (
              <Button variant="primary" size="sm" onClick={handleApplyCrop}>
                <Check size={14} strokeWidth={2.5} />
                Apply Crop
              </Button>
            )}
          </div>
        </div>
      )}

      {!isProcessing && tab === 'filter' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="flex-1 min-h-0 pt-14 p-3 bg-black">
            <ZoomableImage
              key={previewUrl}
              src={previewUrl}
              alt="Filtered preview"
              className="w-full h-full"
            />
          </div>
          <div className="shrink-0 border-t border-border-subtle bg-black">
            <FilterPanel
              imageUrl={page.croppedUrl ?? page.originalUrl}
              currentFilter={page.filter}
              onFilterChange={handleFilterChange}
              isOpenCVReady={isOpenCVReady}
            />
          </div>
        </div>
      )}

      {!isProcessing && tab === 'ocr' && <OcrPanel pageId={page.id} />}

      {/* Bottom tab pills — floating */}
      <div className="shrink-0 flex justify-center pb-safe bg-black">
        <div className="flex gap-1 p-1 mb-2 rounded-full bg-surface-overlay border border-border-subtle">
          {TAB_CONFIG.map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`
                flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium
                transition-[background-color,color] duration-[var(--duration-fast)] ease-[var(--ease-out-expo)]
                ${tab === key
                  ? 'bg-white text-black'
                  : 'text-text-secondary hover:text-white'}
              `}
            >
              <Icon size={13} strokeWidth={2} />
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
