import React, { useState } from 'react';
import { db } from '../services/db';
import { useWebSocket } from '../context/WebSocketContext';

interface CreatePostProps {
  onPostCreated: () => void;
}

const CreatePost: React.FC<CreatePostProps> = ({ onPostCreated }) => {
  const [content, setContent] = useState('');
  const [media, setMedia] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const { sendMessage } = useWebSocket();
  const currentUserId = 'me'; // Hardcoded

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMedia(reader.result as string);
        setMediaType(file.type.startsWith('video') ? 'video' : 'image');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !media) return;

    // Extract hashtags
    const hashtags = content.match(/#[a-zA-Z0-9_]+/g)?.map(h => h.slice(1)) || [];

    const post = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
      userId: currentUserId,
      content,
      media: media || undefined,
      mediaType: mediaType || undefined,
      timestamp: Date.now(),
      hashtags
    };

    await db.createPost(post);
    sendMessage({ type: 'NEW_POST', postId: post.id });

    // Reset form
    setContent('');
    setMedia(null);
    setMediaType(null);
    onPostCreated();
  };

  return (
    <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', background: '#fff', marginBottom: '20px' }}>
      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind? Use #hashtags!"
          style={{ width: '100%', height: '80px', padding: '10px', marginBottom: '10px', resize: 'none', border: '1px solid #ddd', borderRadius: '4px' }}
        />

        <div style={{ marginBottom: '10px' }}>
          <input
            type="file"
            accept="image/*,video/*"
            onChange={handleFileChange}
            id="fileInput"
            style={{ display: 'none' }}
          />
          <label htmlFor="fileInput" style={{ cursor: 'pointer', color: '#2196F3', display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 'bold' }}>
            📷 Add Media
          </label>
          {media && (
            <div style={{ marginTop: '10px', position: 'relative', display: 'inline-block' }}>
              {mediaType === 'video' ? (
                <video src={media} style={{ maxHeight: '100px' }} controls />
              ) : (
                <img src={media} alt="Preview" style={{ maxHeight: '100px' }} />
              )}
              <button
                type="button"
                onClick={() => { setMedia(null); setMediaType(null); }}
                style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}
              >
                ×
              </button>
            </div>
          )}
        </div>

        <button type="submit" style={{ width: '100%', padding: '10px', background: '#2196F3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
          Post
        </button>
      </form>
    </div>
  );
};

export default CreatePost;
