export interface ImageItem {
  id: string;
  url: string;
  title: string;
  date: string;
  tags: string[];
}

export const generateMockData = (count: number): ImageItem[] => {
  const data: ImageItem[] = [];
  const tagsList = ['nature', 'city', 'tech', 'people', 'food', 'travel'];

  for (let i = 0; i < count; i++) {
    const randomTag = tagsList[Math.floor(Math.random() * tagsList.length)];
    const width = 300 + Math.floor(Math.random() * 200);
    const height = 200 + Math.floor(Math.random() * 200);

    data.push({
      id: `img-${i}`,
      url: `https://picsum.photos/${width}/${height}?random=${i}`,
      title: `Image ${i + 1}`,
      date: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString(),
      tags: [randomTag],
    });
  }
  return data;
};