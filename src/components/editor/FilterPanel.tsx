import { useState, useEffect, useCallback, useRef } from 'react';
import type { FilterType } from '../../types/scan';
import { loadImage, imageToCanvas, canvasToObjectUrl } from '../../lib/utils/imageUtils';

interface FilterPanelProps {
  imageUrl: string;
  currentFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  isOpenCVReady: boolean;
}

const FILTERS: { type: FilterType; label: string }[] = [
  { type: 'original', label: 'Original' },
  { type: 'document', label: 'Document' },
  { type: 'bw', label: 'B&W' },
  { type: 'photo', label: 'Photo' },
  { type: 'enhance', label: 'Enhance' },
];

/**
 * Horizontal row of filter thumbnail previews.
 * Each thumbnail is a mini preview of the filter applied to the image.
 */
export function FilterPanel({
  imageUrl,
  currentFilter,
  onFilterChange,
  isOpenCVReady,
}: FilterPanelProps) {
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({});
  const thumbnailsRef = useRef<Record<string, string>>({});

  // Generate filter thumbnails
  const generateThumbnails = useCallback(async () => {
    if (!isOpenCVReady) return;

    const img = await loadImage(imageUrl);
    // Small thumbnails for preview (60px wide)
    const canvas = imageToCanvas(img, 120);

    const newThumbnails: Record<string, string> = {};
    newThumbnails['original'] = await canvasToObjectUrl(canvas, 'image/jpeg', 0.6);

    const { applyFilter } = await import('../../lib/opencv/imageFilters');

    for (const f of FILTERS) {
      if (f.type === 'original') continue;
      try {
        const filtered = applyFilter(canvas, f.type);
        newThumbnails[f.type] = await canvasToObjectUrl(filtered, 'image/jpeg', 0.6);
      } catch {
        newThumbnails[f.type] = newThumbnails['original'] ?? '';
      }
    }

    // Revoke old thumbnails
    for (const url of Object.values(thumbnailsRef.current)) {
      URL.revokeObjectURL(url);
    }

    thumbnailsRef.current = newThumbnails;
    setThumbnails(newThumbnails);
  }, [imageUrl, isOpenCVReady]);

  useEffect(() => {
    generateThumbnails();
  }, [generateThumbnails]);

  // Cleanup thumbnails on unmount
  useEffect(() => {
    return () => {
      for (const url of Object.values(thumbnailsRef.current)) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  return (
    <div className="flex gap-1.5 px-4 py-3">
      {FILTERS.map((f) => (
        <button
          key={f.type}
          onClick={() => onFilterChange(f.type)}
          className={`
            flex-1 flex flex-col items-center gap-1.5 rounded-xl p-1.5
            transition-[background-color,border-color,color] duration-[var(--duration-fast)] ease-[var(--ease-out-expo)]
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white
            ${currentFilter === f.type
              ? 'bg-white/10 ring-1 ring-white/30'
              : 'hover:bg-white/5'}
          `}
          aria-label={`Apply ${f.label} filter`}
          aria-pressed={currentFilter === f.type}
        >
          <div className="w-full aspect-[3/4] rounded-lg overflow-hidden bg-surface-overlay">
            {thumbnails[f.type] && (
              <img
                src={thumbnails[f.type]}
                alt=""
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <span
            className={`text-[10px] font-medium ${
              currentFilter === f.type ? 'text-white' : 'text-text-secondary'
            }`}
          >
            {f.label}
          </span>
        </button>
      ))}
    </div>
  );
}
