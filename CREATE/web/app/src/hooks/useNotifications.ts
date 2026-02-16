import { useEffect, useRef } from 'react';
import { Habit } from '../db';
import { format } from 'date-fns';

export const useNotifications = (habits: Habit[] | undefined) => {
  const sentNotifications = useRef<Set<string>>(new Set());

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (!habits) return;

    const checkReminders = () => {
      const now = new Date();
      const currentTime = format(now, 'HH:mm');
      const todayKey = format(now, 'yyyy-MM-dd');

      habits.forEach(habit => {
        if (!habit.reminderTime) return;

        // Ensure reminderTime matches format HH:mm
        if (habit.reminderTime === currentTime) {
           const notificationKey = `${habit.id}-${todayKey}-${habit.reminderTime}`;

           if (!sentNotifications.current.has(notificationKey)) {
             if (Notification.permission === 'granted') {
               new Notification(`Time for your habit: ${habit.name}`, {
                 body: habit.goal ? `Goal: ${habit.goal}` : 'Keep up the streak!',
                 // icon: '/assets/icons/icon-192.png' // Optional
               });

               sentNotifications.current.add(notificationKey);
             }
           }
        }
      });
    };

    // Check every minute
    const intervalId = setInterval(checkReminders, 60000);

    // Initial check (wait a bit to ensure hydration/load)
    const timeoutId = setTimeout(checkReminders, 2000);

    return () => {
        clearInterval(intervalId);
        clearTimeout(timeoutId);
    };
  }, [habits]);
};
