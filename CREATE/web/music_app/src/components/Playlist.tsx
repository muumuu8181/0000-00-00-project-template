import React from 'react';
import { Song } from '../data/songs';

interface PlaylistProps {
  songs: Song[];
  currentSongId: string | null;
  onSongSelect: (song: Song) => void;
}

const Playlist: React.FC<PlaylistProps> = ({ songs, currentSongId, onSongSelect }) => {
  return (
    <div className="playlist" style={{ marginTop: '20px', background: '#1e1e1e', borderRadius: '10px', padding: '10px' }}>
      <h3 style={{ color: '#00ff80', borderBottom: '1px solid #333', paddingBottom: '10px', marginTop: 0 }}>Playlist</h3>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {songs.map((song) => (
          <li
            key={song.id}
            onClick={() => onSongSelect(song)}
            style={{
              padding: '10px',
              background: song.id === currentSongId ? '#333' : 'transparent',
              color: song.id === currentSongId ? '#00ff80' : '#fff',
              cursor: 'pointer',
              borderBottom: '1px solid #2a2a2a',
              display: 'flex',
              alignItems: 'center',
              borderRadius: '5px',
              marginBottom: '5px'
            }}
          >
            {song.coverUrl && <img src={song.coverUrl} alt={song.title} style={{ width: '40px', height: '40px', marginRight: '10px', borderRadius: '4px', objectFit: 'cover' }} />}
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 'bold' }}>{song.title}</div>
              <div style={{ fontSize: '0.8rem', color: '#aaa' }}>{song.artist}</div>
            </div>
            {song.id === currentSongId && <span>🎵</span>}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Playlist;
