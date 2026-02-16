import React, { useEffect, useState } from 'react';

const NotificationManager = ({ shouldNotify, title, body }) => {
  const [permission, setPermission] = useState(Notification.permission);

  useEffect(() => {
    if (permission === 'default') {
      Notification.requestPermission().then(setPermission);
    }
  }, [permission]);

  useEffect(() => {
    if (shouldNotify && permission === 'granted') {
      new Notification(title, { body });
    }
  }, [shouldNotify, title, body, permission]);

  return null;
};

export default NotificationManager;
