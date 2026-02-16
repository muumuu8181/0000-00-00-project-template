import React, { useEffect, useState } from 'react';
import { db } from '../services/db';
import { useWebSocket } from '../context/WebSocketContext';

const NotificationList = () => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const currentUserId = 'me'; // Hardcoded
  const { lastMessage } = useWebSocket();

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    // If we receive a notification for us
    if (lastMessage && lastMessage.type === 'NOTIFICATION' && lastMessage.userId === currentUserId) {
        loadNotifications();
    }
  }, [lastMessage]);

  const loadNotifications = async () => {
    const n = await db.getNotifications(currentUserId);
    setNotifications(n.reverse());
    // Mark all as read after a delay or immediately
    n.forEach((notif: any) => {
        if (!notif.read) {
            db.markNotificationRead(notif.id);
        }
    });
  };

  const getMessage = (n: any) => {
      switch (n.type) {
          case 'like': return `liked your post`;
          case 'comment': return `commented on your post`;
          case 'follow': return `started following you`;
          default: return 'interacted with you';
      }
  };

  return (
    <div>
      <h2>Notifications</h2>
      <div style={{ marginTop: '20px' }}>
        {notifications.map(n => (
          <div key={n.id} style={{ padding: '10px', borderBottom: '1px solid #eee', background: n.read ? 'white' : '#e3f2fd', marginBottom: '5px', borderRadius: '4px' }}>
            <span style={{ fontWeight: 'bold' }}>@{n.actorId}</span> {getMessage(n)}
            <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>{new Date(n.timestamp).toLocaleString()}</div>
          </div>
        ))}
        {notifications.length === 0 && <p>No notifications.</p>}
      </div>
    </div>
  );
};

export default NotificationList;
