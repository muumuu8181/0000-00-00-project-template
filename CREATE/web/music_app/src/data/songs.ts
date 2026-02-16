export interface Song {
  id: string;
  title: string;
  artist: string;
  url: string;
  coverUrl?: string;
  lyrics?: string;
  genre?: string;
}

export const songs: Song[] = [
  {
    id: '1',
    title: 'Test Song 1 (SoundHelix)',
    artist: 'SoundHelix',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    coverUrl: 'https://via.placeholder.com/150/0000FF/808080?text=Song+1',
    lyrics: "This is a test song.\nLine 2 of lyrics.\nLine 3 of lyrics.",
    genre: 'Electronic'
  },
  {
    id: '2',
    title: 'Short Beep',
    artist: 'Google Actions',
    url: 'https://actions.google.com/sounds/v1/alarms/beep_short.ogg',
    coverUrl: 'https://via.placeholder.com/150/FF0000/FFFFFF?text=Beep',
    lyrics: "Beep beep!",
    genre: 'Sound Effect'
  },
  {
    id: '3',
    title: 'Digital Alarm',
    artist: 'Google Actions',
    url: 'https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg',
    coverUrl: 'https://via.placeholder.com/150/00FF00/000000?text=Alarm',
    lyrics: "Alarm ringing...",
    genre: 'Sound Effect'
  }
];
