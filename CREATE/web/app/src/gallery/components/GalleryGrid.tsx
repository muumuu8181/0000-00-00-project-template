import React, { useState, useEffect, useRef } from 'react';
import { ImageItem } from '../utils/mockData';
import ImageCard from './ImageCard';

interface GalleryGridProps {
  images: ImageItem[];
  onImageClick: (image: ImageItem) => void;
}

const COLUMN_WIDTH = 300;
const GAP = 20;
const ROW_HEIGHT = 380; // Card height + gap

const GalleryGrid: React.FC<GalleryGridProps> = ({ images, onImageClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(3);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(window.innerHeight);
  const [offsetTop, setOffsetTop] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth;
        const cols = Math.max(1, Math.floor(width / (COLUMN_WIDTH + GAP)));
        setColumns(cols);
        setOffsetTop(containerRef.current.offsetTop);
      }
      setViewportHeight(window.innerHeight);
    };

    window.addEventListener('resize', handleResize);
    // Delay initial check to ensure layout is ready
    setTimeout(handleResize, 100);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrollTop(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const totalRows = Math.ceil(images.length / columns);
  const totalHeight = totalRows * ROW_HEIGHT;

  const buffer = 2;
  // Adjust scrollTop by offsetTop to get relative scroll position
  const relativeScrollTop = Math.max(0, scrollTop - offsetTop);
  const startRow = Math.max(0, Math.floor(relativeScrollTop / ROW_HEIGHT) - buffer);
  const endRow = Math.min(totalRows, Math.ceil((relativeScrollTop + viewportHeight) / ROW_HEIGHT) + buffer);

  const visibleItems = [];
  for (let row = startRow; row < endRow; row++) {
    for (let col = 0; col < columns; col++) {
      const index = row * columns + col;
      if (index < images.length) {
        visibleItems.push({
          image: images[index],
          top: row * ROW_HEIGHT,
          left: col * (COLUMN_WIDTH + GAP),
        });
      }
    }
  }

  return (
    <div ref={containerRef} style={{ height: totalHeight, position: 'relative', width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
      {visibleItems.map((item) => (
        <div
          key={item.image.id}
          style={{
            position: 'absolute',
            top: item.top,
            left: item.left,
            width: COLUMN_WIDTH,
            height: ROW_HEIGHT - GAP,
          }}
        >
          <ImageCard image={item.image} onClick={onImageClick} />
        </div>
      ))}
    </div>
  );
};

export default GalleryGrid;