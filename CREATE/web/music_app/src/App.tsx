import React, { useState, useEffect, useCallback } from 'react';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { useEqualizer } from './hooks/useEqualizer';
import PlayerControls from './components/PlayerControls';
import Playlist from './components/Playlist';
import Recommendations from './components/Recommendations';
import Equalizer from './components/Equalizer';
import Lyrics from './components/Lyrics';
import { songs, Song } from './data/songs';

const App: React.FC = () => {
  const {
    audioRef,
    isPlaying,
    currentTime,
    duration,
    volume,
    play,
    pause,
    togglePlay,
    seek,
    setVolume,
    audioContext,
    sourceNode
  } = useAudioPlayer();

  const { bands, gains, setBandGain } = useEqualizer(audioContext, sourceNode);

  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  const currentSong = songs[currentSongIndex];

  // Handle song change
  useEffect(() => {
    if (audioRef.current) {
        // Remember if we were playing before changing the track
        // We use a ref or just rely on current isPlaying state logic
        // But since we want to auto-play when user clicks Next/Prev/Playlist,
        // we generally assume yes if interaction happened.
        // However, standard behavior: if playing, keep playing. If paused, stay paused?
        // Usually clicking "Next" implies "Play Next".
        // But here I'll stick to: if it was playing, keep playing.
        // AND if the change was triggered by "Next" (user action), we usually want play.
        // But the effect doesn't know source of change.

        // Let's rely on isPlaying state captured in closure
        const shouldPlay = isPlaying;

        audioRef.current.src = currentSong.url;

        if (shouldPlay) {
            audioRef.current.play().catch(e => console.warn("Auto-play prevented:", e));
        }
    }
  }, [currentSongIndex]); // Only re-run when song changes

  const handleNext = useCallback(() => {
    if (isShuffle) {
        let nextIndex = Math.floor(Math.random() * songs.length);
        // Avoid repeating same song if possible
        if (nextIndex === currentSongIndex && songs.length > 1) {
            nextIndex = (nextIndex + 1) % songs.length;
        }
        setCurrentSongIndex(nextIndex);
    } else {
        setCurrentSongIndex((prev) => (prev + 1) % songs.length);
    }
  }, [isShuffle, currentSongIndex]);

  const handlePrevious = useCallback(() => {
    setCurrentSongIndex((prev) => (prev - 1 + songs.length) % songs.length);
  }, []);

  // Handle song end (auto-advance)
  useEffect(() => {
      const audio = audioRef.current;
      if (!audio) return;

      const onEnded = () => {
          if (isRepeat) {
              audio.currentTime = 0;
              play();
          } else {
              handleNext();
              // handleNext updates index, which triggers the src-change effect.
              // We also need to ensure it plays.
              // The src-change effect uses `isPlaying`.
              // When `ended` fires, `isPlaying` becomes false (via useAudioPlayer event listener).
              // So src-change effect sees false and won't play.
              // We need to force play.
              setTimeout(() => play(), 100);
          }
      };

      audio.addEventListener('ended', onEnded);
      return () => audio.removeEventListener('ended', onEnded);
  }, [isRepeat, handleNext, play]);

  const handleSongSelect = (song: Song) => {
      const index = songs.findIndex(s => s.id === song.id);
      if (index !== -1) {
          setCurrentSongIndex(index);
          // Force play on direct selection
          setTimeout(() => play(), 50);
      }
  };

  return (
    <div className="app-container" style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <header style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ flex: 1, margin: 0, color: '#00ff80' }}>Music Stream</h1>
        <div style={{ fontSize: '0.8rem', color: '#888' }}>v1.0</div>
      </header>

      <div className="main-player" style={{ textAlign: 'center' }}>
        <img
            src={currentSong.coverUrl || 'https://via.placeholder.com/300'}
            alt="Cover"
            style={{ width: '200px', height: '200px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.5)', objectFit: 'cover' }}
        />
        <h2 style={{ margin: '10px 0 5px' }}>{currentSong.title}</h2>
        <p style={{ margin: 0, color: '#aaa' }}>{currentSong.artist}</p>

        {/* Hidden Audio Element */}
        <audio ref={audioRef} crossOrigin="anonymous" />

        <PlayerControls
          isPlaying={isPlaying}
          onPlayPause={togglePlay}
          onNext={() => { handleNext(); setTimeout(() => play(), 50); }} // Force play on manual next
          onPrevious={() => { handlePrevious(); setTimeout(() => play(), 50); }} // Force play on manual prev
          isShuffle={isShuffle}
          onShuffle={() => setIsShuffle(!isShuffle)}
          isRepeat={isRepeat}
          onRepeat={() => setIsRepeat(!isRepeat)}
          currentTime={currentTime}
          duration={duration}
          onSeek={seek}
          volume={volume}
          onVolumeChange={setVolume}
        />
      </div>

      <Equalizer bands={bands} gains={gains} onGainChange={setBandGain} />

      <div className="content-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
         <Lyrics lyrics={currentSong.lyrics} />
         <Recommendations songs={songs} onSongSelect={handleSongSelect} />
         <Playlist songs={songs} currentSongId={currentSong.id} onSongSelect={handleSongSelect} />
      </div>
    </div>
  );
};

export default App;
