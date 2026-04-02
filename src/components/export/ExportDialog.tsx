import { useState, useCallback } from 'react';
import { useScanStore } from '../../store/scanStore';
import { useUiStore } from '../../store/uiStore';
import { generatePdf } from '../../lib/pdf/pdfGenerator';
import { canvasToBlob, loadImage, imageToCanvas } from '../../lib/utils/imageUtils';
import { shareOrDownload } from '../../lib/share/shareHandler';
import { Spinner } from '../ui/Spinner';
import { FileDown, FileImage, Share2 } from 'lucide-react';
import type { ExportFormat } from '../../types/scan';

/** Export dialog — large format cards + export button */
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
        if (pages.length === 1) {
          const page = pages[0]!;
          const imageUrl = page.filteredUrl ?? page.croppedUrl ?? page.originalUrl;
          const img = await loadImage(imageUrl);
          const canvas = imageToCanvas(img);
          const blob = await canvasToBlob(canvas, 'image/jpeg', 0.92);
          await shareOrDownload(blob, 'jpg', 'image/jpeg');
        } else {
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
    <div className="shrink-0 bg-surface-raised border-t border-border-subtle rounded-t-3xl px-6 pt-5 pb-6 pb-safe">
      {/* Handle */}
      <div className="flex justify-center mb-4">
        <div className="w-10 h-1 rounded-full bg-white/15" />
      </div>

      <h2 className="text-sm font-semibold text-white mb-4">Export as</h2>

      {/* Format selection — horizontal pills */}
      <div className="flex gap-2 mb-5">
        <FormatCard
          icon={<FileDown size={18} strokeWidth={1.5} />}
          label="PDF"
          description="Document"
          selected={format === 'pdf'}
          onClick={() => setFormat('pdf')}
        />
        <FormatCard
          icon={<FileImage size={18} strokeWidth={1.5} />}
          label="JPG"
          description={pages.length > 1 ? `${pages.length} images` : 'Image'}
          selected={format === 'jpg'}
          onClick={() => setFormat('jpg')}
        />
      </div>

      {/* Export action */}
      {isExporting ? (
        <div className="flex justify-center py-3">
          <Spinner label="Preparing export..." />
        </div>
      ) : (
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
          Export {format.toUpperCase()}
          <Share2 size={16} strokeWidth={2} />
        </button>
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
        flex-1 flex items-center gap-3 p-4 rounded-xl
        border transition-[background-color,border-color,color] duration-[var(--duration-fast)] ease-[var(--ease-out-expo)]
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white
        ${selected
          ? 'border-white/30 bg-white/8 text-white'
          : 'border-border-default bg-surface-overlay text-text-secondary hover:bg-white/5'}
      `}
      aria-pressed={selected}
    >
      {icon}
      <div className="flex flex-col items-start">
        <span className="text-sm font-semibold">{label}</span>
        <span className="text-[10px] text-text-secondary">{description}</span>
      </div>
    </button>
  );
}
