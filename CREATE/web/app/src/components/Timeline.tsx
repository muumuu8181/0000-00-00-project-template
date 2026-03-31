import React, { useEffect, useState } from 'react';
import { db } from '../services/db';
import { useWebSocket } from '../context/WebSocketContext';
import Post from './Post';
import CreatePost from './CreatePost';

const Timeline = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const { lastMessage } = useWebSocket();
  const currentUserId = 'me'; // Hardcoded for now

  useEffect(() => {
    loadPosts();
  }, []);

  useEffect(() => {
    if (lastMessage && lastMessage.type === 'NEW_POST') {
      loadPosts();
    }
    // Also could optimize for LIKE/COMMENT updates without full reload
  }, [lastMessage]);

  const loadPosts = async () => {
    const p = await db.getPosts();
    // Sort by date desc
    setPosts(p.reverse());
  };

  return (
    <div>
      <h2>Timeline</h2>
      <CreatePost onPostCreated={loadPosts} />
      <div style={{ marginTop: '20px' }}>
        {posts.map(post => (
          <Post key={post.id} post={post} currentUserId={currentUserId} />
        ))}
        {posts.length === 0 && <p>No posts yet. Be the first to post!</p>}
      </div>
    </div>
  );
};

export default Timeline;
