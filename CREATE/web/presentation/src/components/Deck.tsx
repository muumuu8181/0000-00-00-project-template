import React, { useEffect, useRef, memo } from 'react';
import Reveal from 'reveal.js';
import 'reveal.js/dist/reveal.css';
import 'reveal.js/dist/theme/black.css'; // Default theme
import { Deck as DeckType } from '../types';
import MediaEmbed from './MediaEmbed';

interface DeckProps {
  deck: DeckType;
}

const Deck = memo<DeckProps>(({ deck }) => {
  const deckRef = useRef<HTMLDivElement>(null);
  const revealInstance = useRef<Reveal.Api | null>(null);
  const isReady = useRef(false);

  useEffect(() => {
    if (deckRef.current && !revealInstance.current) {
      try {
        revealInstance.current = new Reveal(deckRef.current, {
          embedded: true,
          hash: false,
          slideNumber: true,
          plugins: []
        });

        revealInstance.current.initialize().then(() => {
          console.log('Reveal.js initialized successfully');
          isReady.current = true;
        }).catch(err => {
            console.error('Reveal.js initialization failed:', err);
        });
      } catch (e) {
          console.error('Error creating Reveal instance:', e);
      }
    }

    return () => {
      try {
        isReady.current = false;
        if (revealInstance.current) {
          revealInstance.current.destroy();
          revealInstance.current = null;
        }
      } catch (e) {
        console.error('Error destroying Reveal instance:', e);
      }
    };
  }, []);

  useEffect(() => {
    if (revealInstance.current && isReady.current) {
      revealInstance.current.sync();
      revealInstance.current.slide(0);
    }
  }, [deck]);

  return (
    <div className="reveal" ref={deckRef} style={{ height: '100vh', width: '100%' }}>
      <div className="slides">
        {deck.slides.map((slide) => (
          <section key={slide.id}
                   data-transition={slide.transition || 'slide'}
                   data-background-color={slide.background}>

            {slide.type === 'title' && (
              <div style={{ textAlign: 'center' }}>
                <h1 style={{ marginBottom: '0.5em' }}>{slide.title || 'Untitled'}</h1>
                <h3 style={{ opacity: 0.7 }}>{slide.content}</h3>
              </div>
            )}

            {slide.type === 'content' && (
              <div style={{ textAlign: 'left', padding: '0 50px' }}>
                <h2>{slide.title}</h2>
                <div style={{ fontSize: '0.8em', lineHeight: '1.4' }}>
                  {(slide.content || '').split('\n').map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </div>
            )}

            {slide.type === 'image' && (
              <div>
                <h2>{slide.title}</h2>
                {slide.imageUrl ? (
                  <img src={slide.imageUrl} alt={slide.title} style={{ maxHeight: '60vh', maxWidth: '80vw' }} />
                ) : (
                  <p>(No Image)</p>
                )}
              </div>
            )}

            {slide.type === 'pdf' && (
                <div style={{ textAlign: 'center' }}>
                    <h2>{slide.title}</h2>
                    {slide.pdfUrl ? (
                         <div className="pdf-container">
                             <MediaEmbed url={slide.pdfUrl} pageNumber={slide.pageNumber || 1} />
                         </div>
                    ) : <p>(No PDF URL)</p>}
                </div>
            )}

          </section>
        ))}
      </div>
    </div>
  );
});

export default Deck;
