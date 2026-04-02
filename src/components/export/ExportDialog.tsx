import { useState, useCallback } from 'react';
import { useScanStore } from '../../store/scanStore';
import { useUiStore } from '../../store/uiStore';
import { generatePdf } from '../../lib/pdf/pdfGenerator';
import { canvasToBlob, loadImage, imageToCanvas } from '../../lib/utils/imageUtils';
import { shareOrDownload } from '../../lib/share/shareHandler';
import { Button } from '../ui/Button';
import { Spinner } from '../ui/Spinner';
import { FileDown, FileImage, Share2 } from 'lucide-react';
import type { ExportFormat } from '../../types/scan';

/** Export dialog — format selection and share/download */
export function ExportDialog() {
  const pages = useScanStore((s) => s.pages);
  const showToast = useUiStore((s) => s.showToast);
  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = useCallback(async () => {
    if (pages.length === 0) return;
    setIsExporting(true);

    try {
      if (format === 'pdf') {
        const blob = await generatePdf(pages);
        await shareOrDownload(blob, 'pdf', 'application/pdf');
        showToast('PDF exported successfully');
      } else {
        // Single JPG or multiple
        if (pages.length === 1) {
          const page = pages[0]!;
          const imageUrl = page.filteredUrl ?? page.croppedUrl ?? page.originalUrl;
          const img = await loadImage(imageUrl);
          const canvas = imageToCanvas(img);
          const blob = await canvasToBlob(canvas, 'image/jpeg', 0.92);
          await shareOrDownload(blob, 'jpg', 'image/jpeg');
        } else {
          // Multiple pages — zip them
          const { zipSync } = await import('fflate');
          const files: Record<string, Uint8Array> = {};

          for (let i = 0; i < pages.length; i++) {
            const page = pages[i]!;
            const imageUrl = page.filteredUrl ?? page.croppedUrl ?? page.originalUrl;
            const img = await loadImage(imageUrl);
            const canvas = imageToCanvas(img);
            const blob = await canvasToBlob(canvas, 'image/jpeg', 0.92);
            const buffer = new Uint8Array(await blob.arrayBuffer());
            files[`scan_${String(i + 1).padStart(3, '0')}.jpg`] = buffer;
          }

          const zipped = zipSync(files);
          const zipBlob = new Blob([zipped.buffer as ArrayBuffer], { type: 'application/zip' });
          await shareOrDownload(zipBlob, 'zip', 'application/zip');
        }
        showToast('Images exported successfully');
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        showToast('Export failed. Please try again.');
      }
    } finally {
      setIsExporting(false);
    }
  }, [pages, format, showToast]);

  return (
    <div className="flex flex-col gap-6 p-4">
      <h2 className="text-lg font-medium font-display">Export Scan</h2>

      {/* Format selection */}
      <div className="flex gap-2">
        <FormatCard
          icon={<FileDown size={24} strokeWidth={1.75} />}
          label="PDF"
          description="Single file, ideal for documents"
          selected={format === 'pdf'}
          onClick={() => setFormat('pdf')}
        />
        <FormatCard
          icon={<FileImage size={24} strokeWidth={1.75} />}
          label="JPG"
          description={pages.length > 1 ? `${pages.length} images in a zip` : 'Single image file'}
          selected={format === 'jpg'}
          onClick={() => setFormat('jpg')}
        />
      </div>

      {/* Export button */}
      {isExporting ? (
        <Spinner label="Preparing export..." />
      ) : (
        <Button variant="primary" onClick={handleExport} className="gap-2 w-full">
          <Share2 size={20} strokeWidth={1.75} />
          Export {format.toUpperCase()}
        </Button>
      )}
    </div>
  );
}

interface FormatCardProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  selected: boolean;
  onClick: () => void;
}

function FormatCard({ icon, label, description, selected, onClick }: FormatCardProps) {
  return (
    <button
      onClick={onClick}
      className={`
        flex-1 flex flex-col items-center gap-2 p-4 rounded-xl
        border transition-all duration-[150ms] ease-[var(--ease-out-expo)]
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
        ${selected
          ? 'border-accent bg-accent-muted text-accent'
          : 'border-border-default bg-surface-raised text-text-secondary hover:bg-surface-overlay'}
      `}
      aria-pressed={selected}
    >
      {icon}
      <span className="text-base font-medium">{label}</span>
      <span className="text-xs text-text-tertiary text-center">{description}</span>
    </button>
  );
}
