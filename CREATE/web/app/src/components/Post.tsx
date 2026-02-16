import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { useWebSocket } from '../context/WebSocketContext';

interface PostProps {
  post: any;
  currentUserId: string;
}

const Post: React.FC<PostProps> = ({ post, currentUserId }) => {
  const [likes, setLikes] = useState<any[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const { sendMessage } = useWebSocket();

  useEffect(() => {
    loadInteractions();
  }, [post.id]);

  const loadInteractions = async () => {
    const l = await db.getLikes(post.id);
    const c = await db.getComments(post.id);
    setLikes(l);
    setComments(c);
  };

  const handleLike = async () => {
    const isLiked = await db.toggleLike(post.id, currentUserId);
    loadInteractions();
    sendMessage({ type: 'LIKE', postId: post.id, userId: currentUserId, isLiked });

    if (isLiked && post.userId !== currentUserId) {
       await db.addNotification({
         id: Date.now().toString(36) + Math.random().toString(36).substr(2),
         userId: post.userId,
         type: 'like',
         actorId: currentUserId,
         postId: post.id,
         read: false,
         timestamp: Date.now()
       });
       sendMessage({ type: 'NOTIFICATION', userId: post.userId });
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const comment = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
      postId: post.id,
      userId: currentUserId,
      content: newComment,
      timestamp: Date.now()
    };

    await db.addComment(comment);
    setNewComment('');
    loadInteractions();
    sendMessage({ type: 'COMMENT', postId: post.id });

    if (post.userId !== currentUserId) {
       await db.addNotification({
         id: Date.now().toString(36) + Math.random().toString(36).substr(2),
         userId: post.userId,
         type: 'comment',
         actorId: currentUserId,
         postId: post.id,
         read: false,
         timestamp: Date.now()
       });
       sendMessage({ type: 'NOTIFICATION', userId: post.userId });
    }
  };

  const isLikedByMe = likes.some(l => l.userId === currentUserId);

  return (
    <div style={{ border: '1px solid #ddd', padding: '10px', marginBottom: '10px', borderRadius: '8px', background: '#fff' }}>
      <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>@{post.userId}</div>
      <div style={{ marginBottom: '10px', whiteSpace: 'pre-wrap' }}>{post.content}</div>
      {post.media && (
        <div style={{ marginBottom: '10px' }}>
          {post.mediaType === 'video' ? (
            <video src={post.media} controls style={{ maxWidth: '100%', maxHeight: '400px' }} />
          ) : (
            <img src={post.media} alt="Post media" style={{ maxWidth: '100%', maxHeight: '400px' }} />
          )}
        </div>
      )}
      <div style={{ display: 'flex', gap: '10px', fontSize: '12px', color: '#666', marginBottom: '10px' }}>
        <span>{new Date(post.timestamp).toLocaleString()}</span>
        <span>{post.hashtags?.map((h: string) => `#${h}`).join(' ')}</span>
      </div>

      <div style={{ marginTop: '10px', borderTop: '1px solid #eee', paddingTop: '10px', display: 'flex', gap: '15px' }}>
        <button onClick={handleLike} style={{ background: 'none', border: 'none', cursor: 'pointer', color: isLikedByMe ? '#e91e63' : '#333', display: 'flex', alignItems: 'center', gap: '5px' }}>
          {isLikedByMe ? '❤️' : '🤍'} {likes.length}
        </button>
        <button onClick={() => setShowComments(!showComments)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#333', display: 'flex', alignItems: 'center', gap: '5px' }}>
          💬 {comments.length}
        </button>
      </div>

      {showComments && (
        <div style={{ marginTop: '10px', background: '#f9f9f9', padding: '10px', borderRadius: '5px' }}>
          {comments.map(c => (
            <div key={c.id} style={{ marginBottom: '8px', fontSize: '14px', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>
              <strong>@{c.userId}</strong>: {c.content}
            </div>
          ))}
          <form onSubmit={handleComment} style={{ marginTop: '10px', display: 'flex', gap: '5px' }}>
            <input
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
            <button type="submit" style={{ padding: '8px 16px', background: '#2196F3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Post</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Post;
