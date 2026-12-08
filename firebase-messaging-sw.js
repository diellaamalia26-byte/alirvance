/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: 'AIzaSyCGBBnZDP8mn5NwUA9FyxugxDPiu6SlwYU',
    authDomain: 'alirvance-fe2e3.firebaseapp.com',
    projectId: 'alirvance-fe2e3',
    storageBucket: 'alirvance-fe2e3.firebasestorage.app',
    messagingSenderId: '684722078702',
    appId: '1:684722078702:web:ccc950eb39e447361f44ff'
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    const notif = payload.notification || {};
    const data = payload.data || {};
    const title = notif.title || data.title || 'ALIRVANCE — Peringatan Dini Banjir';
    const options = {
        body: notif.body || data.body || 'Status tinggi muka air sungai Surabaya meningkat.',
        icon: '/assets/logo-alirvance.jpg',
        badge: '/assets/logo-alirvance.jpg',
        vibrate: [200, 100, 200],
        data: { url: data.url || '/' }
    };

    self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const targetUrl = (event.notification.data && event.notification.data.url) || '/';

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
            for (const client of windowClients) {
                if ('focus' in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) {
                return clients.openWindow(targetUrl);
            }
            return null;
        })
    );
});