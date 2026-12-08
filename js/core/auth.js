/**
 * Authentication flows, shell switching, and role-based workspace routing.
 */

import { DEMO_ACCOUNTS } from '../config/constants.js';
import { signInWithGooglePopup } from '../config/firebase.js';
import { clearActiveSession, getActiveSession, saveActiveSession } from './session.js';
import { notifyToast, refreshIcons } from './ui.js';
import { initHero3D, initLogin3D, resizeViewer } from '../features/three-scenes.js';
import { stopFloodSimulation, switchAdminTab } from '../roles/admin.js';
import { switchPetugasTab } from '../roles/petugas.js';
import { switchWargaTab } from '../roles/warga.js';

const LOCAL_USERS_KEY = 'alirvance_registered_users_v1';

function getLocalRegisteredUsers() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveLocalRegisteredUser(email, userData) {
  const users = getLocalRegisteredUsers();
  users[email] = userData;
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

function getInitialsFromName(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function hideAllMainShells() {
  ['publicShell', 'loginShell', 'wargaShell', 'adminShell', 'petugasShell'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add('d-none-view');
  });
}

export function showPublicPage(subpage = 'landing') {
  hideAllMainShells();
  document.getElementById('publicShell').classList.remove('d-none-view');
  document.getElementById('publicLandingView').classList.toggle('d-none-view', subpage !== 'landing');
  document.getElementById('publicAboutView').classList.toggle('d-none-view', subpage !== 'about');
  document.getElementById('navPubLanding').classList.toggle('active', subpage === 'landing');
  document.getElementById('navPubAbout').classList.toggle('active', subpage === 'about');
  if (subpage === 'landing') {
    initHero3D();
    resizeViewer('hero');
    requestAnimationFrame(() => resizeViewer('hero'));
  }
  window.scrollTo(0, 0);
  refreshIcons();
}

export function openLoginPage(initialMode = 'login') {
  hideAllMainShells();
  document.getElementById('loginShell').classList.remove('d-none-view');
  switchAuthMode(initialMode);
  initLogin3D();
  resizeViewer('login');
  requestAnimationFrame(() => resizeViewer('login'));
  window.scrollTo(0, 0);
  refreshIcons();
}

export function exitLoginToPublic() {
  showPublicPage('landing');
}

export function switchAuthMode(mode = 'login') {
  const isRegister = mode === 'register';
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const tabLogin = document.getElementById('tabBtnLogin');
  const tabRegister = document.getElementById('tabBtnRegister');
  const titleEl = document.getElementById('authHeadingTitle');
  const subtitleEl = document.getElementById('authHeadingSubtitle');
  const errBox = document.getElementById('loginErrorBox');
  const okBox = document.getElementById('loginSuccessBox');

  if (errBox) errBox.classList.add('d-none');
  if (okBox) okBox.classList.add('d-none');

  if (loginForm) loginForm.classList.toggle('d-none', isRegister);
  if (registerForm) registerForm.classList.toggle('d-none', !isRegister);

  if (tabLogin && tabRegister) {
    if (isRegister) {
      tabRegister.style.background = '#FFFFFF';
      tabRegister.style.color = 'var(--teal-deep)';
      tabRegister.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)';
      tabRegister.classList.add('fw-bold');

      tabLogin.style.background = 'transparent';
      tabLogin.style.color = 'var(--text-muted)';
      tabLogin.style.boxShadow = 'none';
      tabLogin.classList.remove('fw-bold');
    } else {
      tabLogin.style.background = '#FFFFFF';
      tabLogin.style.color = 'var(--teal-deep)';
      tabLogin.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)';
      tabLogin.classList.add('fw-bold');

      tabRegister.style.background = 'transparent';
      tabRegister.style.color = 'var(--text-muted)';
      tabRegister.style.boxShadow = 'none';
      tabRegister.classList.remove('fw-bold');
    }
  }

  if (titleEl) titleEl.textContent = isRegister ? 'Daftar Akun Warga' : 'Masuk';
  if (subtitleEl) {
    subtitleEl.textContent = isRegister
      ? 'Buat akun warga baru melalui formulir di bawah ini.'
      : 'Masuk ke akun Anda untuk mengakses dasbor pemantauan.';
  }
  refreshIcons();
}

export function fillDemoCredentials(role) {
  switchAuthMode('login');
  const map = {
    warga: ['warga@alirvance.demo', 'Warga123!'],
    admin: ['admin@alirvance.demo', 'Admin123!'],
    petugas: ['petugas@alirvance.demo', 'Petugas123!']
  };
  document.getElementById('loginEmail').value = map[role][0];
  document.getElementById('loginPassword').value = map[role][1];
  document.getElementById('loginErrorBox').classList.add('d-none');
}

export function togglePasswordVisibility(inputId = 'loginPassword') {
  const inp = document.getElementById(inputId);
  if (inp) {
    inp.type = inp.type === 'password' ? 'text' : 'password';
  }
}

function showAuthError(title, message) {
  const errBox = document.getElementById('loginErrorBox');
  const okBox = document.getElementById('loginSuccessBox');
  if (okBox) okBox.classList.add('d-none');
  if (errBox) {
    errBox.classList.remove('d-none', 'alert-warning');
    errBox.classList.add('alert-danger');
    const titleEl = document.getElementById('loginErrorTitle');
    const textEl = document.getElementById('loginErrorText');
    if (titleEl) titleEl.textContent = title;
    if (textEl) textEl.textContent = message;
  }
}

function completeRegistrationSuccess(email, message) {
  document.getElementById('registerForm').reset();
  switchAuthMode('login');
  document.getElementById('loginEmail').value = email;
  document.getElementById('loginPassword').value = '';

  const okBox = document.getElementById('loginSuccessBox');
  const okText = document.getElementById('loginSuccessText');
  if (okBox && okText) {
    okText.textContent = message || 'Akun warga berhasil dibuat. Silakan masukkan kata sandi untuk masuk.';
    okBox.classList.remove('d-none');
  }
  notifyToast('Akun Berhasil Dibuat', 'Silakan masuk menggunakan email dan sandi Anda.');
}

export async function handleRegisterSubmit(event) {
  event.preventDefault();
  const name = document.getElementById('registerName').value.trim();
  const email = document.getElementById('registerEmail').value.trim().toLowerCase();
  const password = document.getElementById('registerPassword').value;
  const confirmPassword = document.getElementById('registerConfirmPassword').value;
  const submitBtn = document.getElementById('btnSubmitRegister');

  if (name.length < 2 || name.length > 80) {
    showAuthError('Gagal Mendaftar', 'Nama lengkap harus berisi 2–80 karakter.');
    return;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showAuthError('Gagal Mendaftar', 'Masukkan alamat email yang valid.');
    return;
  }
  if (password.length < 8 || password.length > 128) {
    showAuthError('Gagal Mendaftar', 'Kata sandi harus minimal 8 karakter.');
    return;
  }
  if (password !== confirmPassword) {
    showAuthError('Gagal Mendaftar', 'Konfirmasi kata sandi tidak cocok.');
    return;
  }

  if (submitBtn) submitBtn.disabled = true;

  try {
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });

    if (res.status === 404 || res.status === 405) {
      throw new Error('STATIC_HOSTING');
    }

    const data = await res.json().catch(() => null);
    if (!data) {
      throw new Error('STATIC_HOSTING');
    }

    if (!res.ok) {
      showAuthError('Gagal Mendaftar', data.error || 'Pendaftaran akun gagal.');
      return;
    }

    saveLocalRegisteredUser(email, { name, pass: password, role: 'warga' });
    completeRegistrationSuccess(email, data.message);
  } catch (err) {
    const existingLocal = getLocalRegisteredUsers();
    if (DEMO_ACCOUNTS[email] || existingLocal[email]) {
      showAuthError('Gagal Mendaftar', 'Email sudah terdaftar. Silakan langsung masuk pada tab Masuk.');
      return;
    }
    saveLocalRegisteredUser(email, { name, pass: password, role: 'warga' });
    completeRegistrationSuccess(email, 'Akun warga berhasil dibuat. Silakan masuk menggunakan kata sandi Anda.');
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

export async function handleGoogleRegister() {
  const errBox = document.getElementById('loginErrorBox');
  const errTitle = document.getElementById('loginErrorTitle');
  const errText = document.getElementById('loginErrorText');

  if (errBox && errTitle && errText) {
    errBox.classList.remove('d-none', 'alert-danger');
    errBox.classList.add('alert-warning');
    errTitle.textContent = 'Gunakan Pendaftaran Manual';
    errText.textContent =
      'Silakan isi Nama Lengkap, Email, dan Kata Sandi pada formulir di bawah ini untuk membuat akun warga.';
  } else {
    notifyToast(
      'Gunakan Pendaftaran Manual',
      'Silakan isi formulir manual di bawah untuk membuat akun warga.'
    );
  }
}

export async function handleLoginSubmit(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  const submitBtn = document.getElementById('btnSubmitLogin');

  if (!email || !password) {
    showAuthError('Gagal Masuk', 'Isi email & kata sandi.');
    return;
  }

  if (submitBtn) submitBtn.disabled = true;

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (res.status === 404 || res.status === 405) {
      throw new Error('STATIC_HOSTING');
    }

    const data = await res.json().catch(() => null);
    if (!data) {
      throw new Error('STATIC_HOSTING');
    }

    if (!res.ok) {
      showAuthError('Gagal Masuk', data.error || 'Email atau kata sandi salah.');
      return;
    }

    const user = data.user || {};
    const sessionData = {
      email: user.email || email,
      role: user.role || 'warga',
      name: user.name || email.split('@')[0],
      token: data.token || null,
      loggedInAt: Date.now()
    };
    saveActiveSession(sessionData);
    routeToRoleWorkspace(sessionData);
    notifyToast(`Halo, ${sessionData.name}`, `${sessionData.role.toUpperCase()}`);
  } catch (err) {
    const localUsers = getLocalRegisteredUsers();
    const account = DEMO_ACCOUNTS[email] || localUsers[email];
    if (!account || account.pass !== password) {
      showAuthError('Gagal Masuk', 'Email atau kata sandi tidak sesuai.');
      return;
    }
    const sessionData = { email, role: account.role, name: account.name, loggedInAt: Date.now() };
    saveActiveSession(sessionData);
    routeToRoleWorkspace(sessionData);
    notifyToast(`Halo, ${account.name}`, `${account.role.toUpperCase()}`);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

export function routeToRoleWorkspace(session) {
  if (!session) {
    openLoginPage();
    return;
  }
  hideAllMainShells();

  if (session.role === 'warga') {
    document.getElementById('wargaShell').classList.remove('d-none-view');
    document.getElementById('wargaGreetingName').textContent = `Halo, ${session.name}`;
    document.getElementById('wargaHeaderUser').textContent = session.name;
    const initialsEl = document.getElementById('wargaHeaderInitials');
    if (initialsEl) initialsEl.textContent = getInitialsFromName(session.name);
    document.getElementById('wargaProfileName').textContent = session.name;
    document.getElementById('wargaProfileEmail').textContent = session.email;
    switchWargaTab('beranda');
  } else if (session.role === 'admin') {
    document.getElementById('adminShell').classList.remove('d-none-view');
    document.getElementById('adminSidebarUser').textContent = session.name;
    switchAdminTab('overview');
  } else if (session.role === 'petugas') {
    document.getElementById('petugasShell').classList.remove('d-none-view');
    switchPetugasTab('tugas');
  }
  refreshIcons();
}

export async function logoutSession() {
  const currentSession = getActiveSession();
  if (currentSession && currentSession.token) {
    fetch('/api/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${currentSession.token}` }
    }).catch(() => {});
  }

  stopFloodSimulation();
  ['wargaSidebar', 'adminSidebar', 'petugasSidebar'].forEach((id) => {
    const sb = document.getElementById(id);
    if (sb) sb.classList.remove('open');
  });
  document.querySelectorAll('.modal.show').forEach((modalEl) => {
    const inst = typeof window.bootstrap !== 'undefined' ? window.bootstrap.Modal.getInstance(modalEl) : null;
    if (inst) inst.hide();
    modalEl.classList.remove('show');
    modalEl.style.display = 'none';
    modalEl.setAttribute('aria-hidden', 'true');
  });
  document.body.classList.remove('modal-open');
  document.body.style.overflow = '';
  document.body.style.paddingRight = '';
  document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove());

  const toastStack = document.getElementById('toastStack');
  if (toastStack) toastStack.innerHTML = '';

  clearActiveSession();
  showPublicPage('landing');
}

window.handleGoogleRegister = handleGoogleRegister;