import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '../services/db';
import Post from './Post';
import { useWebSocket } from '../context/WebSocketContext';

const Profile = () => {
  const { userId } = useParams<{ userId: string }>();
  const [posts, setPosts] = useState<any[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const currentUserId = 'me'; // Hardcoded
  const { sendMessage } = useWebSocket();

  const targetUserId = userId || 'me';

  useEffect(() => {
    loadProfile();
  }, [targetUserId]);

  const loadProfile = async () => {
    const p = await db.getPostsByUser(targetUserId);
    setPosts(p.reverse());

    if (targetUserId !== currentUserId) {
        const follows = await db.getFollows(currentUserId);
        const following = follows.find((f: any) => f.followingId === targetUserId);
        setIsFollowing(!!following);
    }

    const followers = await db.getFollowers(targetUserId);
    setFollowersCount(followers.length);
  };

  const toggleFollow = async () => {
      if (isFollowing) {
          await db.unfollowUser(currentUserId, targetUserId);
          setIsFollowing(false);
          setFollowersCount(prev => prev - 1);
      } else {
          await db.followUser(currentUserId, targetUserId);
          setIsFollowing(true);
          setFollowersCount(prev => prev + 1);

          await db.addNotification({
             id: Date.now().toString(36) + Math.random().toString(36).substr(2),
             userId: targetUserId,
             type: 'follow',
             actorId: currentUserId,
             read: false,
             timestamp: Date.now()
           });
           sendMessage({ type: 'NOTIFICATION', userId: targetUserId });
      }
  };

  return (
    <div>
      <div style={{ padding: '20px', borderBottom: '1px solid #ccc', marginBottom: '20px' }}>
        <h2>@{targetUserId}</h2>
        <p>Followers: {followersCount}</p>
        {targetUserId !== currentUserId && (
            <button onClick={toggleFollow} style={{ padding: '10px 20px', background: isFollowing ? '#ccc' : '#2196F3', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                {isFollowing ? 'Unfollow' : 'Follow'}
            </button>
        )}
      </div>
      <div>
        <h3>Posts</h3>
        {posts.map(post => (
          <Post key={post.id} post={post} currentUserId={currentUserId} />
        ))}
        {posts.length === 0 && <p>No posts yet.</p>}
      </div>
    </div>
  );
};

export default Profile;
