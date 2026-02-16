import { openDB, DBSchema } from 'idb';

interface User {
  id: string;
  name: string;
  handle: string;
  avatar?: string;
  bio?: string;
}

interface Post {
  id: string;
  userId: string;
  content: string;
  media?: string;
  mediaType?: 'image' | 'video';
  timestamp: number;
  hashtags: string[];
}

interface Comment {
  id: string;
  postId: string;
  userId: string;
  content: string;
  timestamp: number;
}

interface Like {
  id: string;
  postId: string;
  userId: string;
  timestamp: number;
}

interface Follow {
  id: string;
  followerId: string;
  followingId: string;
  timestamp: number;
}

interface Notification {
  id: string;
  userId: string;
  type: 'like' | 'comment' | 'follow';
  actorId: string;
  postId?: string;
  read: boolean;
  timestamp: number;
}

interface SNSDB extends DBSchema {
  users: {
    key: string;
    value: User;
  };
  posts: {
    key: string;
    value: Post;
    indexes: { 'by-user': string; 'by-date': number };
  };
  comments: {
    key: string;
    value: Comment;
    indexes: { 'by-post': string };
  };
  likes: {
    key: string;
    value: Like;
    indexes: { 'by-post': string };
  };
  follows: {
    key: string;
    value: Follow;
    indexes: { 'by-follower': string; 'by-following': string };
  };
  notifications: {
    key: string;
    value: Notification;
    indexes: { 'by-user': string };
  };
}

const dbPromise = openDB<SNSDB>('sns-db', 1, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('users')) {
      db.createObjectStore('users', { keyPath: 'id' });
    }
    if (!db.objectStoreNames.contains('posts')) {
      const postStore = db.createObjectStore('posts', { keyPath: 'id' });
      postStore.createIndex('by-user', 'userId');
      postStore.createIndex('by-date', 'timestamp');
    }
    if (!db.objectStoreNames.contains('comments')) {
      const commentStore = db.createObjectStore('comments', { keyPath: 'id' });
      commentStore.createIndex('by-post', 'postId');
    }
    if (!db.objectStoreNames.contains('likes')) {
      const likeStore = db.createObjectStore('likes', { keyPath: 'id' });
      likeStore.createIndex('by-post', 'postId');
    }
    if (!db.objectStoreNames.contains('follows')) {
      const followStore = db.createObjectStore('follows', { keyPath: 'id' });
      followStore.createIndex('by-follower', 'followerId');
      followStore.createIndex('by-following', 'followingId');
    }
    if (!db.objectStoreNames.contains('notifications')) {
      const notificationStore = db.createObjectStore('notifications', { keyPath: 'id' });
      notificationStore.createIndex('by-user', 'userId');
    }
  },
});

export const db = {
  async createUser(user: User) {
    return (await dbPromise).put('users', user);
  },
  async getUser(id: string) {
    return (await dbPromise).get('users', id);
  },
  async createPost(post: Post) {
    return (await dbPromise).add('posts', post);
  },
  async getPosts() {
    return (await dbPromise).getAllFromIndex('posts', 'by-date');
  },
  async getPostsByUser(userId: string) {
    return (await dbPromise).getAllFromIndex('posts', 'by-user', userId);
  },
  async addComment(comment: Comment) {
    return (await dbPromise).add('comments', comment);
  },
  async getComments(postId: string) {
    return (await dbPromise).getAllFromIndex('comments', 'by-post', postId);
  },
  async toggleLike(postId: string, userId: string) {
    const id = `${postId}_${userId}`;
    const db = await dbPromise;
    const existing = await db.get('likes', id);
    if (existing) {
      await db.delete('likes', id);
      return false; // unliked
    } else {
      await db.put('likes', {
        id,
        postId,
        userId,
        timestamp: Date.now(),
      });
      return true; // liked
    }
  },
  async getLikes(postId: string) {
    return (await dbPromise).getAllFromIndex('likes', 'by-post', postId);
  },
  async followUser(followerId: string, followingId: string) {
    const id = `${followerId}_${followingId}`;
    return (await dbPromise).put('follows', {
      id,
      followerId,
      followingId,
      timestamp: Date.now(),
    });
  },
  async unfollowUser(followerId: string, followingId: string) {
    const id = `${followerId}_${followingId}`;
    return (await dbPromise).delete('follows', id);
  },
  async getFollows(userId: string) {
    // Get who the user is following
    return (await dbPromise).getAllFromIndex('follows', 'by-follower', userId);
  },
  async getFollowers(userId: string) {
    return (await dbPromise).getAllFromIndex('follows', 'by-following', userId);
  },
  async addNotification(notification: Notification) {
    return (await dbPromise).add('notifications', notification);
  },
  async getNotifications(userId: string) {
    return (await dbPromise).getAllFromIndex('notifications', 'by-user', userId);
  },
  async markNotificationRead(id: string) {
    const db = await dbPromise;
    const notif = await db.get('notifications', id);
    if (notif) {
      notif.read = true;
      await db.put('notifications', notif);
    }
  }
};
