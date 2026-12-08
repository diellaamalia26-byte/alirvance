// js/config/firebase.js
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
    getMessaging,
    getToken,
    isSupported,
    onMessage
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging.js';

const firebaseConfig = {
    apiKey: 'AIzaSyCGBBnZDP8mn5NwUA9FyxugxDPiu6SlwYU',
    authDomain: 'alirvance-fe2e3.firebaseapp.com',
    projectId: 'alirvance-fe2e3',
    storageBucket: 'alirvance-fe2e3.firebasestorage.app',
    messagingSenderId: '684722078702',
    appId: '1:684722078702:web:ccc950eb39e447361f44ff'
};

const VAPID_KEY =
    'BGf2BriDBo7pplSpxHLmXrWghCqAZttzLbwwhea7sdzjQyGOo_Enh6aV3Bny91fdAxB6EIqfaDfcijaKKUvXb9o';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

let messagingInstance = null;
let foregroundListenerBound = false;

export async function signInWithGooglePopup() {
    const result = await signInWithPopup(auth, googleProvider);
    const idToken = await result.user.getIdToken();
    return {
        idToken,
        email: result.user.email,
        name: result.user.displayName
    };
}

export async function registerFcmDeviceToken(onForegroundAlert) {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
        return null;
    }

    const supported = await isSupported().catch(() => false);
    if (!supported) {
        return null;
    }

    if (!messagingInstance) {
        messagingInstance = getMessaging(app);
    }

    if (!foregroundListenerBound && typeof onForegroundAlert === 'function') {
        onMessage(messagingInstance, (payload) => {
            onForegroundAlert(payload);
        });
        foregroundListenerBound = true;
    }

    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    await navigator.serviceWorker.ready;

    const token = await getToken(messagingInstance, {
        vapidKey: VAPID_KEY,
        serviceWorkerRegistration: registration
    });

    if (token) {
        localStorage.setItem('alirvance_fcm_token', token);
    }
    return token || null;
}