import React, { useState, useEffect } from 'react';
import { Slide, Deck as DeckType } from './types';
import './styles.css';

// We will replace these with real components soon
import Deck from './components/Deck';
import Editor from './components/Editor';

const initialDeck: DeckType = {
  theme: 'black',
  slides: [
    {
      id: '1',
      type: 'title',
      title: 'Welcome to My Presentation',
      content: 'This is a subtitle',
    },
    {
      id: '2',
      type: 'content',
      title: 'Agenda',
      content: '- Introduction\n- Features\n- Conclusion',
    }
  ]
};

function App() {
  const [deck, setDeck] = useState<DeckType>(() => {
    const saved = localStorage.getItem('presentation-deck');
    return saved ? JSON.parse(saved) : initialDeck;
  });

  const [mode, setMode] = useState<'editor' | 'present'>('editor');

  useEffect(() => {
    localStorage.setItem('presentation-deck', JSON.stringify(deck));
  }, [deck]);

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(deck, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "presentation.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>Presentation Tool</h1>
        <div className="mode-toggle">
          <button
            className={mode === 'editor' ? 'active' : ''}
            onClick={() => setMode('editor')}
          >
            Editor
          </button>
          <button
            className={mode === 'present' ? 'active' : ''}
            onClick={() => setMode('present')}
          >
            Present
          </button>
          <button
            onClick={handleExport}
            style={{ marginLeft: '10px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', padding: '8px 12px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Export JSON
          </button>
        </div>
      </header>

      <main className="app-content">
        {mode === 'editor' ? (
          <Editor deck={deck} setDeck={setDeck} />
        ) : (
          <Deck deck={deck} />
        )}
      </main>
    </div>
  );
}

export default App;
