import { PDFDocument } from 'pdf-lib';
import { canvasToBlob, loadImage, imageToCanvas } from '../utils/imageUtils';
import type { ScanPage } from '../../types/scan';

const A4_WIDTH_PT = 595.28;
const A4_HEIGHT_PT = 841.89;

/**
 * Generate a PDF from scanned pages.
 * Images are embedded as JPEG at the specified quality.
 * Returns a Blob of the PDF file.
 */
export async function generatePdf(
  pages: ScanPage[],
  quality: 'high' | 'medium' | 'low' = 'high',
): Promise<Blob> {
  const qualityMap = { high: 0.92, medium: 0.75, low: 0.5 };
  const jpegQuality = qualityMap[quality];

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle('Scanned Document');
  pdfDoc.setCreator('ScanFastOnline');
  pdfDoc.setProducer('ScanFastOnline — https://scanfast.online');
  pdfDoc.setCreationDate(new Date());

  for (const scanPage of pages) {
    const imageUrl = scanPage.filteredUrl ?? scanPage.croppedUrl ?? scanPage.originalUrl;
    const img = await loadImage(imageUrl);
    const canvas = imageToCanvas(img);
    const blob = await canvasToBlob(canvas, 'image/jpeg', jpegQuality);
    const jpegBytes = new Uint8Array(await blob.arrayBuffer());
    const jpegImage = await pdfDoc.embedJpg(jpegBytes);

    // Scale image to fit A4 while maintaining aspect ratio
    const imgAspect = jpegImage.width / jpegImage.height;
    const pageAspect = A4_WIDTH_PT / A4_HEIGHT_PT;

    let drawWidth: number;
    let drawHeight: number;

    if (imgAspect > pageAspect) {
      drawWidth = A4_WIDTH_PT;
      drawHeight = A4_WIDTH_PT / imgAspect;
    } else {
      drawHeight = A4_HEIGHT_PT;
      drawWidth = A4_HEIGHT_PT * imgAspect;
    }

    const page = pdfDoc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);

    // Center the image on the page
    const x = (A4_WIDTH_PT - drawWidth) / 2;
    const y = (A4_HEIGHT_PT - drawHeight) / 2;

    page.drawImage(jpegImage, {
      x,
      y,
      width: drawWidth,
      height: drawHeight,
    });
  }

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}
