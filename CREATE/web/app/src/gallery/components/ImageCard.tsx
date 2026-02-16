import React, { useState, useRef, useEffect } from 'react';
import { ImageItem } from '../utils/mockData';

interface ImageCardProps {
  image: ImageItem;
  onClick: (image: ImageItem) => void;
  style?: React.CSSProperties;
}

const ImageCard: React.FC<ImageCardProps> = ({ image, onClick, style }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        });
      },
      { rootMargin: '100px' }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={imgRef}
      className="image-card"
      onClick={() => onClick(image)}
      style={style}
    >
      {isVisible ? (
        <img
          src={image.url}
          alt={image.title}
          onLoad={() => setIsLoaded(true)}
          style={{ opacity: isLoaded ? 1 : 0, transition: 'opacity 0.5s' }}
        />
      ) : (
        <div className="placeholder" />
      )}
      <div className="info">
        <h3>{image.title}</h3>
        <div className="tags">
            {image.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
        </div>
      </div>
    </div>
  );
};

export default ImageCard;