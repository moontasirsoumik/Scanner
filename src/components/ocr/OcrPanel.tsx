import { useState, useCallback } from 'react';
import { useOCR } from '../../hooks/useOCR';
import { useScanStore } from '../../store/scanStore';
import { loadImage, imageToCanvas } from '../../lib/utils/imageUtils';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { Spinner } from '../ui/Spinner';
import { Copy, FileText } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';

interface OcrPanelProps {
  pageId: string;
}

/** Panel to trigger OCR and display extracted text */
export function OcrPanel({ pageId }: OcrPanelProps) {
  const page = useScanStore((s) => s.pages.find((p) => p.id === pageId));
  const updatePageOcr = useScanStore((s) => s.updatePageOcr);
  const { isLoading, progress, recognizeFromCanvas } = useOCR();
  const [text, setText] = useState(page?.ocrText ?? '');
  const showToast = useUiStore((s) => s.showToast);

  const handleExtract = useCallback(async () => {
    if (!page) return;
    const imageUrl = page.filteredUrl ?? page.croppedUrl ?? page.originalUrl;
    const img = await loadImage(imageUrl);
    const canvas = imageToCanvas(img);
    const result = await recognizeFromCanvas(canvas);
    setText(result);
    updatePageOcr(pageId, result);
  }, [page, pageId, recognizeFromCanvas, updatePageOcr]);

  const handleCopy = useCallback(async () => {
    if (text) {
      await navigator.clipboard.writeText(text);
      showToast('Text copied to clipboard');
    }
  }, [text, showToast]);

  if (!page) return null;

  return (
    <div className="flex flex-col gap-4 p-4">
      {!text && !isLoading && (
        <Button variant="secondary" onClick={handleExtract} className="gap-2">
          <FileText size={20} strokeWidth={1.75} />
          Extract Text
        </Button>
      )}

      {isLoading && (
        <div className="space-y-3">
          <Spinner label="Recognizing text..." />
          <ProgressBar progress={progress} label="OCR Progress" />
        </div>
      )}

      {text && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-secondary">Extracted Text</span>
            <Button variant="ghost" size="sm" onClick={handleCopy} className="gap-1.5">
              <Copy size={16} strokeWidth={1.75} />
              Copy
            </Button>
          </div>
          <textarea
            value={text}
            readOnly
            className="
              w-full h-48 bg-surface-sunken rounded-lg p-3
              text-sm font-mono text-text-primary
              border border-border-subtle resize-none
              focus-visible:outline-2 focus-visible:outline-accent
            "
          />
        </div>
      )}
    </div>
  );
}
