export interface Slide {
  id: string;
  type: 'title' | 'content' | 'image' | 'pdf';
  title?: string;
  content?: string; // Markdown supported
  imageUrl?: string;
  pdfUrl?: string;
  pageNumber?: number;
  transition?: string; // none, fade, slide, convex, concave, zoom
  background?: string;
}

export interface Deck {
  slides: Slide[];
  theme: string; // black, white, league, beige, sky, night, serif, simple, solarized
}
