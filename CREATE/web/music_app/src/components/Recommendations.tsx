import React, { useMemo } from 'react';
import { Song } from '../data/songs';

interface RecommendationsProps {
  songs: Song[];
  onSongSelect: (song: Song) => void;
}

const Recommendations: React.FC<RecommendationsProps> = ({ songs, onSongSelect }) => {
  // Memoize random selection to avoid reshuffling on every render unless songs change
  const recommendedSongs = useMemo(() => {
      // Create a deterministic but "random" subset based on available songs
      // Just picking the last 3 for now, or shuffle
      return [...songs].sort(() => 0.5 - Math.random()).slice(0, 3);
  }, [songs]);

  return (
    <div className="recommendations" style={{ marginTop: '20px', background: '#2c2c2c', borderRadius: '10px', padding: '10px' }}>
      <h3 style={{ color: '#00ccff', borderBottom: '1px solid #444', paddingBottom: '10px', marginTop: 0 }}>Recommended for You</h3>
      <div style={{ display: 'flex', gap: '15px', overflowX: 'auto', paddingBottom: '10px' }}>
        {recommendedSongs.map((song) => (
          <div
            key={song.id}
            onClick={() => onSongSelect(song)}
            style={{
              minWidth: '120px',
              maxWidth: '120px',
              background: '#3a3a3a',
              padding: '10px',
              borderRadius: '8px',
              cursor: 'pointer',
              textAlign: 'center',
              flexShrink: 0
            }}
          >
            {song.coverUrl && <img src={song.coverUrl} alt={song.title} style={{ width: '100px', height: '100px', borderRadius: '8px', marginBottom: '8px', objectFit: 'cover' }} />}
            <div style={{ fontSize: '0.9rem', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.title}</div>
            <div style={{ fontSize: '0.7rem', color: '#aaa', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.artist}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Recommendations;
