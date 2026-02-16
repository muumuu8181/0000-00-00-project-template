import React, { useState } from 'react';
import { Slide, Deck } from '../types';
import SlideEditor from './SlideEditor';

interface EditorProps {
  deck: Deck;
  setDeck: (deck: Deck) => void;
}

const Editor: React.FC<EditorProps> = ({ deck, setDeck }) => {
  const [selectedSlideId, setSelectedSlideId] = useState<string | null>(deck.slides[0]?.id || null);

  const handleAddSlide = () => {
    const newSlide: Slide = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'content',
      title: 'New Slide',
      content: '- Bullet 1\n- Bullet 2',
    };
    const newDeck = { ...deck, slides: [...deck.slides, newSlide] };
    setDeck(newDeck);
    setSelectedSlideId(newSlide.id);
  };

  const handleDeleteSlide = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this slide?')) {
        const newSlides = deck.slides.filter(s => s.id !== id);
        const newDeck = { ...deck, slides: newSlides };
        setDeck(newDeck);
        if (selectedSlideId === id) {
            setSelectedSlideId(newSlides[0]?.id || null);
        }
    }
  };

  const handleSelectSlide = (id: string) => {
    setSelectedSlideId(id);
  };

  const handleSlideChange = (updatedSlide: Slide) => {
    const newSlides = deck.slides.map(s => s.id === updatedSlide.id ? updatedSlide : s);
    setDeck({ ...deck, slides: newSlides });
  };

  const selectedSlide = deck.slides.find(s => s.id === selectedSlideId);

  return (
    <div className="editor-container">
      <div className="sidebar">
        <div className="toolbar">
            <button onClick={handleAddSlide} style={{ width: '100%', padding: '10px', background: '#007bff', color: 'white', border: 'none', cursor: 'pointer' }}>+ Add Slide</button>
        </div>
        <div className="slide-list" style={{ marginTop: '10px' }}>
            {deck.slides.map((slide, index) => (
            <div
                key={slide.id}
                className={`slide-item ${selectedSlideId === slide.id ? 'active' : ''}`}
                onClick={() => handleSelectSlide(slide.id)}
                style={{
                    padding: '10px',
                    border: '1px solid #ddd',
                    marginBottom: '5px',
                    cursor: 'pointer',
                    background: selectedSlideId === slide.id ? '#e0f0ff' : '#fff',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}
            >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '180px' }}>
                    {index + 1}. {slide.title || '(Untitled)'}
                </span>
                <button
                    onClick={(e) => handleDeleteSlide(slide.id, e)}
                    style={{ background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer', fontWeight: 'bold' }}
                >
                    ×
                </button>
            </div>
            ))}
        </div>
      </div>

      <div className="main-content">
        {selectedSlide ? (
            <SlideEditor slide={selectedSlide} onChange={handleSlideChange} />
        ) : (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: '#666' }}>
                Select a slide to edit
            </div>
        )}
      </div>
    </div>
  );
};

export default Editor;
