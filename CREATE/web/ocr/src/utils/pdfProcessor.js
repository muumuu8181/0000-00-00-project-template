import * as pdfjsLib from 'pdfjs-dist';

// Configure worker
// Using the worker from the installed package
// Vite handles this import.meta.url pattern well
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export async function convertPdfToImages(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const numPages = pdf.numPages;
    const images = [];

    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      // Scale 2.0 provides better resolution for OCR
      const viewport = page.getViewport({ scale: 2.0 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({
        canvasContext: context,
        viewport: viewport
      }).promise;

      const imageUrl = canvas.toDataURL('image/png');
      images.push(imageUrl);
    }

    return images;
  } catch (error) {
    console.error("PDF Processing Error:", error);
    throw error;
  }
}
