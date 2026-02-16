import React from 'react';

interface PlayerControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  isShuffle: boolean;
  onShuffle: () => void;
  isRepeat: boolean;
  onRepeat: () => void;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
}

const PlayerControls: React.FC<PlayerControlsProps> = ({
  isPlaying,
  onPlayPause,
  onNext,
  onPrevious,
  isShuffle,
  onShuffle,
  isRepeat,
  onRepeat,
  currentTime,
  duration,
  onSeek,
  volume,
  onVolumeChange
}) => {
  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="player-controls" style={{ padding: '20px', background: '#1e1e1e', borderRadius: '10px', marginTop: '20px' }}>
      <div className="progress-bar" style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <span style={{ minWidth: '40px' }}>{formatTime(currentTime)}</span>
        <input
          type="range"
          min={0}
          max={duration || 0}
          value={currentTime}
          onChange={(e) => onSeek(Number(e.target.value))}
          style={{ flex: 1, margin: '0 10px', accentColor: '#00ff80' }}
        />
        <span style={{ minWidth: '40px', textAlign: 'right' }}>{formatTime(duration)}</span>
      </div>

      <div className="controls-row" style={{ display: 'flex', justifyContent: 'center', gap: '20px', alignItems: 'center', marginBottom: '15px' }}>
        <button
            onClick={onShuffle}
            style={{
                background: 'none',
                border: 'none',
                color: isShuffle ? '#00ff80' : '#888',
                fontSize: '1.2rem',
                cursor: 'pointer'
            }}
            title="Shuffle"
        >
          🔀
        </button>
        <button onClick={onPrevious} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}>⏮</button>
        <button
            onClick={onPlayPause}
            style={{
                background: '#00ff80',
                border: 'none',
                borderRadius: '50%',
                width: '50px',
                height: '50px',
                fontSize: '1.5rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#000'
            }}
        >
          {isPlaying ? '⏸' : '▶️'}
        </button>
        <button onClick={onNext} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}>⏭</button>
        <button
            onClick={onRepeat}
            style={{
                background: 'none',
                border: 'none',
                color: isRepeat ? '#00ff80' : '#888',
                fontSize: '1.2rem',
                cursor: 'pointer'
            }}
            title="Repeat"
        >
          🔁
        </button>
      </div>

      <div className="volume-control" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
        <span>🔈</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          style={{ width: '100px', accentColor: '#00ff80' }}
        />
        <span>🔊</span>
      </div>
    </div>
  );
};

export default PlayerControls;
