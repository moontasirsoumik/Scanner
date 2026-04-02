import { generateScanFilename } from '../utils/fileNaming';

/**
 * Share or download a file using the Web Share API with download fallback.
 */
export async function shareOrDownload(
  blob: Blob,
  extension: string,
  mimeType: string,
): Promise<void> {
  const filename = generateScanFilename(extension);

  // Try Web Share API first (mobile)
  if (navigator.share && navigator.canShare) {
    const file = new File([blob], filename, { type: mimeType });
    const shareData = { files: [file] };

    if (navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        // User cancelled or share failed — fall through to download
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
  }

  // Fallback: download via temporary anchor
  downloadBlob(blob, filename);
}

/** Download a blob as a file via a temporary anchor element */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
