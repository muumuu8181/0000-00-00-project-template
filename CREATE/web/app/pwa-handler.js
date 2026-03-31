import { Workbox } from 'workbox-window';

if ('serviceWorker' in navigator) {
  const wb = new Workbox('/sw.js');

  wb.addEventListener('installed', (event) => {
    if (event.isUpdate) {
      if (confirm('新しいバージョンが利用可能です。更新しますか？')) {
        wb.messageSkipWaiting();
        window.location.reload();
      }
    }
  });

  wb.register();
}

// Function exposed to global scope for button click
window.enableNotifications = async () => {
    if (!('Notification' in window)) {
        alert('このブラウザは通知に対応していません。');
        return;
    }

    try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            console.log('Notification permission granted.');
            const registration = await navigator.serviceWorker.ready;

            // Log that we are ready for subscription (Backend required for actual push)
            console.log('Ready to subscribe to push service via:', registration);
            alert('通知が許可されました！');
        } else {
            console.log('Notification permission denied.');
            alert('通知が拒否されました。設定から変更してください。');
        }
    } catch (error) {
        console.error('Error requesting notification permission:', error);
    }
};
