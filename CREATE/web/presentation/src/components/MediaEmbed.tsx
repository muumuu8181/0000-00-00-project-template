import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';

// Set worker source
// Note: This relies on the CDN being available and the version matching.
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface MediaEmbedProps {
  url: string;
  pageNumber: number;
}

const MediaEmbed: React.FC<MediaEmbedProps> = ({ url, pageNumber }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const renderPdf = async () => {
      if (!url) return;

      setLoading(true);
      setError(null);

      try {
        const loadingTask = pdfjsLib.getDocument(url);
        const pdf = await loadingTask.promise;

        // Ensure page number is valid
        const validPageNumber = Math.max(1, Math.min(pageNumber, pdf.numPages));

        const page = await pdf.getPage(validPageNumber);

        // Adjust scale based on window size or fixed
        const scale = 1.5;
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) return;

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        };

        await page.render(renderContext).promise;
        setLoading(false);
      } catch (err) {
        console.error('Error rendering PDF:', err);
        setError('Failed to load PDF. CORS or invalid URL?');
        setLoading(false);
      }
    };

    renderPdf();
  }, [url, pageNumber]);

  return (
    <div className="media-embed" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
      {loading && <p>Loading PDF...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: '60vh', height: 'auto', display: loading || error ? 'none' : 'block' }} />
    </div>
  );
};

export default MediaEmbed;
