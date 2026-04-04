import { useState, useMemo } from 'react';
import { ImageItem } from '../utils/mockData';

export const useGallery = (initialImages: ImageItem[]) => {
  const [images, setImages] = useState<ImageItem[]>(initialImages);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const filteredImages = useMemo(() => {
    return images.filter((img) => {
      const matchesSearch = img.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesTag = selectedTag ? img.tags.includes(selectedTag) : true;
      return matchesSearch && matchesTag;
    });
  }, [images, searchTerm, selectedTag]);

  const addImage = (newImage: ImageItem) => {
    setImages((prev) => [newImage, ...prev]);
  };

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    images.forEach(img => img.tags.forEach(tag => tags.add(tag)));
    return Array.from(tags);
  }, [images]);

  return {
    images: filteredImages,
    addImage,
    searchTerm,
    setSearchTerm,
    selectedTag,
    setSelectedTag,
    allTags
  };
};