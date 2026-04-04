import React, { useState } from 'react';
import { generateMockData, ImageItem } from './utils/mockData';
import { useGallery } from './hooks/useGallery';
import GalleryGrid from './components/GalleryGrid';
import SearchBar from './components/SearchBar';
import UploadModal from './components/UploadModal';
import Slideshow from './components/Slideshow';

const initialData = generateMockData(100);

const App: React.FC = () => {
  const {
    images,
    addImage,
    searchTerm,
    setSearchTerm,
    selectedTag,
    setSelectedTag,
    allTags
  } = useGallery(initialData);

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [slideshowIndex, setSlideshowIndex] = useState<number | null>(null);

  const handleImageClick = (image: ImageItem) => {
    const index = images.findIndex(img => img.id === image.id);
    if (index !== -1) setSlideshowIndex(index);
  };

  const handleNext = () => {
    if (slideshowIndex !== null) {
      setSlideshowIndex((slideshowIndex + 1) % images.length);
    }
  };

  const handlePrev = () => {
    if (slideshowIndex !== null) {
      setSlideshowIndex((slideshowIndex - 1 + images.length) % images.length);
    }
  };

  return (
    <div className="gallery-app">
      <header>
        <h1>Advanced Image Gallery</h1>
        <button className="upload-btn" onClick={() => setIsUploadOpen(true)}>Upload Image</button>
      </header>

      <SearchBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        tags={allTags}
        selectedTag={selectedTag}
        onTagSelect={setSelectedTag}
      />

      <main>
        {images.length === 0 ? (
          <p className="no-results">No images found.</p>
        ) : (
          <GalleryGrid images={images} onImageClick={handleImageClick} />
        )}
      </main>

      {isUploadOpen && (
        <UploadModal
          onClose={() => setIsUploadOpen(false)}
          onUpload={addImage}
        />
      )}

      {slideshowIndex !== null && (
        <Slideshow
          images={images}
          currentIndex={slideshowIndex}
          onClose={() => setSlideshowIndex(null)}
          onNext={handleNext}
          onPrev={handlePrev}
        />
      )}
    </div>
  );
};

export default App;