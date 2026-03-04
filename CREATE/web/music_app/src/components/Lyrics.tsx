import React from 'react';

interface LyricsProps {
  lyrics?: string;
}

const Lyrics: React.FC<LyricsProps> = ({ lyrics }) => {
  return (
    <div className="lyrics" style={{ marginTop: '20px', background: '#2c2c2c', borderRadius: '10px', padding: '20px', minHeight: '150px', textAlign: 'center' }}>
      <h3 style={{ color: '#ffcc00', marginTop: 0, borderBottom: '1px solid #444', paddingBottom: '10px' }}>Lyrics</h3>
      {lyrics ? (
        <div style={{ maxHeight: '200px', overflowY: 'auto', padding: '10px' }}>
            <pre style={{ fontFamily: 'inherit', whiteSpace: 'pre-wrap', lineHeight: '1.6', color: '#ddd', margin: 0 }}>
            {lyrics}
            </pre>
        </div>
      ) : (
        <p style={{ color: '#888', fontStyle: 'italic' }}>No lyrics available for this track.</p>
      )}
    </div>
  );
};

export default Lyrics;
