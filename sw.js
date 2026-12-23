// Service Worker dla OSP Sokołowice — obsługa powiadomień na zablokowanym ekranie

self.addEventListener('install', (event) => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

// Odbiór powiadomień push z serwera (np. Firebase Cloud Messaging / OneSignal / własny backend)
self.addEventListener('push', (event) => {
    let data = {
        title: 'OSP Sokołowice',
        body: 'Masz nowe powiadomienie w aplikacji jednostki.',
        targetTab: 'chat'
    };

    if (event.data) {
        try {
            const parsed = event.data.json();
            data = { ...data, ...parsed };
        } catch (e) {
            data.body = event.data.text() || data.body;
        }
    }

    const options = {
        body: data.body,
        icon: 'logo-osp.png',
        badge: 'logo-osp.png',
        vibrate: [200, 100, 200, 100, 250],
        tag: data.targetTab ? `osp-${data.targetTab}` : 'osp-alert',
        renotify: true,
        requireInteraction: true,
        data: {
            targetTab: data.targetTab || 'chat',
            url: './index.html'
        }
    };

    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

// Kliknięcie w powiadomienie na ekranie blokady / pasku telefonu
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const targetTab = event.notification.data?.targetTab || 'chat';
    const targetUrl = event.notification.data?.url || './index.html';

    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if ('focus' in client) {
                    client.postMessage({ type: 'OPEN_TAB', tab: targetTab });
                    return client.focus();
                }
            }
            if (self.clients.openWindow) {
                return self.clients.openWindow(`${targetUrl}#tab=${targetTab}`);
            }
        })
    );
});
