/**
- Reusable DOM/UI helpers: badges, toast notifications, FCM push notifications, and responsive sidebars.
 */

import { registerFcmDeviceToken } from '../config/firebase.js';

export function renderBadge(key, text) {
  return `<span class="badge-status st-${key}">${text}</span>`;
}

function handleIncomingFcmForeground(payload) {
  const notif = (payload && payload.notification) || {};
  const data = (payload && payload.data) || {};
  const title = notif.title || data.title || 'ALIRVANCE — Peringatan Banjir';
  const body = notif.body || data.body || 'Status tinggi muka air sungai Surabaya meningkat.';
  notifyToast(title, body, true);
}

export async function syncFcmRegistrationIfPermitted() {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
    return null;
  }
  try {
    return await registerFcmDeviceToken(handleIncomingFcmForeground);
  } catch (err) {
    console.warn('FCM token sync skipped:', err);
    return null;
  }
}

export function updateNotificationPermissionUI() {
  const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
  const dotEl = document.getElementById('wargaNotifStatusDot');
  const textEl = document.getElementById('wargaNotifPermText');
  const btnEl = document.getElementById('btnWargaNotifPermission');

  if (dotEl) {
    if (perm === 'granted') {
      dotEl.style.background = 'var(--status-normal)';
    } else if (perm === 'denied') {
      dotEl.style.background = '#94A3B8';
    } else {
      dotEl.style.background = 'var(--coral-accent)';
    }
  }

  if (textEl) {
    if (perm === 'granted') {
      textEl.textContent = 'Diizinkan (FCM Push Aktif)';
      textEl.style.color = 'var(--status-normal)';
    } else if (perm === 'denied') {
      textEl.textContent = 'Diblokir di pengaturan browser';
      textEl.style.color = 'var(--coral-accent)';
    } else if (perm === 'unsupported') {
      textEl.textContent = 'Browser tidak mendukung notifikasi';
      textEl.style.color = 'var(--text-muted)';
    } else {
      textEl.textContent = 'Belum diizinkan';
      textEl.style.color = 'var(--text-muted)';
    }
  }

  if (btnEl) {
    btnEl.title =
      perm === 'granted'
        ? 'Notifikasi Peringatan Banjir (FCM) Aktif'
        : 'Klik untuk Mengizinkan Notifikasi Browser';
  }

  if (perm === 'granted') {
    syncFcmRegistrationIfPermitted();
  }
}

export async function requestBrowserNotificationPermission() {
  if (typeof Notification === 'undefined') {
    notifyToast('Tidak Didukung', 'Browser ini tidak mendukung notifikasi push.');
    return 'unsupported';
  }

  if (Notification.permission === 'granted') {
    const token = await syncFcmRegistrationIfPermitted();
    updateNotificationPermissionUI();
    notifyToast(
      'Notifikasi Push Aktif',
      token
        ? 'Perangkat terdaftar di Firebase Cloud Messaging (tetap aktif meski tab ditutup).'
        : 'Peringatan dini sungai Surabaya sudah diizinkan.'
    );
    return 'granted';
  }

  if (Notification.permission === 'denied') {
    updateNotificationPermissionUI();
    notifyToast(
      'Izin Notifikasi Diblokir',
      'Aktifkan izin Notifikasi lewat ikon gembok/info di bilah alamat browser.'
    );
    return 'denied';
  }

  try {
    const permission = await Notification.requestPermission();
    updateNotificationPermissionUI();
    if (permission === 'granted') {
      const token = await syncFcmRegistrationIfPermitted();
      notifyToast(
        'Notifikasi Push Diizinkan',
        token
          ? 'Perangkat berhasil terdaftar di FCM untuk peringatan banjir.'
          : 'Anda akan menerima peringatan dini sungai Surabaya.'
      );
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        reg.showNotification('ALIRVANCE — Notifikasi Aktif', {
          body: 'Peringatan dini tinggi muka air sungai Surabaya telah diaktifkan.',
          icon: '/assets/logo-alirvance.jpg',
          badge: '/assets/logo-alirvance.jpg'
        });
      }
    } else {
      notifyToast('Izin Ditolak', 'Notifikasi browser tidak diaktifkan.');
    }
    return permission;
  } catch (err) {
    notifyToast('Gagal Meminta Izin', 'Tidak dapat memunculkan dialog izin notifikasi.');
    return 'default';
  }
}

export function notifyToast(title, desc, isEmergency = false) {
  const stack = document.getElementById('toastStack');
  if (stack) {
    const el = document.createElement('div');
    el.className = `toast-item ${isEmergency ? 'emergency' : ''}`;
    el.innerHTML = `<div class="fw-bold small">${title}</div><div class="small text-muted mt-0.5">${desc}</div>`;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 4200);
  }

  if (
    isEmergency &&
    typeof Notification !== 'undefined' &&
    Notification.permission === 'granted' &&
    document.hidden
  ) {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then((reg) =>
          reg.showNotification(`ALIRVANCE: ${title}`, {
            body: desc,
            icon: '/assets/logo-alirvance.jpg',
            badge: '/assets/logo-alirvance.jpg'
          })
        )
        .catch(() => { });
    }
  }
}

export function toggleRoleSidebar(sidebarId, open) {
  const el = document.getElementById(sidebarId);
  if (el) el.classList.toggle('open', open);
}

export function refreshIcons() {
  if (typeof window.lucide !== 'undefined' && document.querySelector('i[data-lucide]')) {
    window.lucide.createIcons();
  }
}