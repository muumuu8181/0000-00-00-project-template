import React, { useEffect } from 'react';
import { ImageItem } from '../utils/mockData';

interface SlideshowProps {
  images: ImageItem[];
  currentIndex: number;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

const Slideshow: React.FC<SlideshowProps> = ({
  images,
  currentIndex,
  onClose,
  onNext,
  onPrev
}) => {
  const currentImage = images[currentIndex];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNext, onPrev]);

  if (!currentImage) return null;

  return (
    <div className="slideshow-overlay">
      <button className="close-btn" onClick={onClose}>×</button>
      <button className="nav-btn prev" onClick={onPrev}>‹</button>

      <div className="slideshow-content">
        <img src={currentImage.url} alt={currentImage.title} />
        <div className="caption">
          <h3>{currentImage.title}</h3>
          <p>{new Date(currentImage.date).toLocaleDateString()}</p>
          <div className="tags">
            {currentImage.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
          </div>
        </div>
      </div>

      <button className="nav-btn next" onClick={onNext}>›</button>
    </div>
  );
};

export default Slideshow;