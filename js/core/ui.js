/**
 * Reusable DOM/UI helpers: badges, toast notifications, and responsive sidebars.
 */

export function renderBadge(key, text) {
  return `<span class="badge-status st-${key}">${text}</span>`;
}

export function notifyToast(title, desc, isEmergency = false) {
  const stack = document.getElementById('toastStack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = `toast-item ${isEmergency ? 'emergency' : ''}`;
  el.innerHTML = `<div class="fw-bold small">${title}</div><div class="small text-muted mt-0.5">${desc}</div>`;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 4200);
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
