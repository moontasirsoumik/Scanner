import { useState, useCallback, useRef } from 'react';
import { useOCR } from '../../hooks/useOCR';
import { useScanStore } from '../../store/scanStore';
import { loadImage, imageToCanvas } from '../../lib/utils/imageUtils';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { Spinner } from '../ui/Spinner';
import { ZoomableImage } from '../ui/ZoomableImage';
import { Copy, FileText } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';
import type { OcrWord } from '../../lib/ocr/tesseractWorker';

interface OcrPanelProps {
  pageId: string;
}

/** OCR panel — overlays recognized text visibly on the document image */
export function OcrPanel({ pageId }: OcrPanelProps) {
  const page = useScanStore((s) => s.pages.find((p) => p.id === pageId));
  const updatePageOcr = useScanStore((s) => s.updatePageOcr);
  const { isLoading, progress, recognizeFromCanvas } = useOCR();
  const [words, setWords] = useState<OcrWord[]>([]);
  const [imageSize, setImageSize] = useState<{ w: number; h: number } | null>(null);
  const [plainText, setPlainText] = useState(page?.ocrText ?? '');
  const showToast = useUiStore((s) => s.showToast);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleExtract = useCallback(async () => {
    if (!page) return;
    const imageUrl = page.filteredUrl ?? page.croppedUrl ?? page.originalUrl;
    try {
      const img = await loadImage(imageUrl);
      const canvas = imageToCanvas(img);
      const result = await recognizeFromCanvas(canvas);
      setWords(result.words);
      setImageSize({ w: result.imageWidth, h: result.imageHeight });
      setPlainText(result.text);
      updatePageOcr(pageId, result.text);
    } catch {
      showToast('Failed to extract text. Please try again.');
    }
  }, [page, pageId, recognizeFromCanvas, updatePageOcr, showToast]);

  const handleCopy = useCallback(async () => {
    if (!plainText) return;
    try {
      await navigator.clipboard.writeText(plainText);
      showToast('Text copied to clipboard');
    } catch {
      showToast('Could not copy — check clipboard permissions');
    }
  }, [plainText, showToast]);

  if (!page) return null;

  const previewUrl = page.filteredUrl ?? page.croppedUrl ?? page.originalUrl;

  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      {/* Toolbar */}
      <div className="shrink-0 flex items-center gap-1.5 px-4 py-2.5 border-b border-border-subtle bg-black mt-12">
        {!words.length && !isLoading && (
          <Button variant="primary" size="sm" onClick={handleExtract}>
            <FileText size={14} strokeWidth={1.75} />
            Extract Text
          </Button>
        )}
        {words.length > 0 && (
          <Button variant="ghost" size="sm" onClick={handleCopy}>
            <Copy size={14} strokeWidth={1.75} />
            Copy All
          </Button>
        )}
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6">
          <Spinner label="Recognizing text..." />
          <div className="w-full max-w-[200px]">
            <ProgressBar progress={progress} />
          </div>
        </div>
      )}

      {/* Image with visible text overlay */}
      {!isLoading && (words.length > 0 || !plainText) && (
        <div
          ref={containerRef}
          className="flex-1 min-h-0 bg-black p-3"
        >
          <ZoomableImage
            key={previewUrl}
            src={previewUrl}
            alt="Scanned document"
            className="w-full h-full"
          >
            {/* Visible text overlay: words rendered at their bounding boxes */}
            {words.length > 0 && imageSize && (
              <div className="absolute inset-0 select-text" aria-label="OCR text overlay">
                {words.map((word, i) => {
                  const left = (word.bbox.x0 / imageSize.w) * 100;
                  const top = (word.bbox.y0 / imageSize.h) * 100;
                  const width = ((word.bbox.x1 - word.bbox.x0) / imageSize.w) * 100;
                  const height = ((word.bbox.y1 - word.bbox.y0) / imageSize.h) * 100;

                  return (
                    <span
                      key={i}
                      className="absolute bg-white/20 text-white cursor-text select-text leading-none flex items-center overflow-hidden backdrop-blur-[1px] rounded-[1px]"
                      style={{
                        left: `${left}%`,
                        top: `${top}%`,
                        width: `${width}%`,
                        height: `${height}%`,
                        fontSize: `${height * 0.85}%`,
                      }}
                      title={word.text}
                    >
                      {word.text}
                    </span>
                  );
                })}
              </div>
            )}
          </ZoomableImage>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !words.length && !plainText && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-xs text-text-tertiary">Extract text to see OCR results</p>
        </div>
      )}
    </div>
  );
}
