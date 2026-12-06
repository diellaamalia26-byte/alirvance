/**
 * Authentication flows, shell switching, and role-based workspace routing.
 */

import { DEMO_ACCOUNTS } from '../config/constants.js';
import { clearActiveSession, saveActiveSession } from './session.js';
import { notifyToast, refreshIcons } from './ui.js';
import { initHero3D, initLogin3D, resizeViewer } from '../features/three-scenes.js';
import { stopFloodSimulation, switchAdminTab } from '../roles/admin.js';
import { switchPetugasTab } from '../roles/petugas.js';
import { switchWargaTab } from '../roles/warga.js';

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

export function openLoginPage() {
  hideAllMainShells();
  document.getElementById('loginShell').classList.remove('d-none-view');
  document.getElementById('loginErrorBox').classList.add('d-none');
  initLogin3D();
  resizeViewer('login');
  requestAnimationFrame(() => resizeViewer('login'));
  window.scrollTo(0, 0);
  refreshIcons();
}

export function exitLoginToPublic() {
  showPublicPage('landing');
}

export function fillDemoCredentials(role) {
  const map = {
    warga: ['warga@alirvance.demo', 'Warga123!'],
    admin: ['admin@alirvance.demo', 'Admin123!'],
    petugas: ['petugas@alirvance.demo', 'Petugas123!']
  };
  document.getElementById('loginEmail').value = map[role][0];
  document.getElementById('loginPassword').value = map[role][1];
  document.getElementById('loginErrorBox').classList.add('d-none');
}

export function togglePasswordVisibility() {
  const inp = document.getElementById('loginPassword');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

export function handleLoginSubmit(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  const errBox = document.getElementById('loginErrorBox');

  if (!email || !password) {
    errBox.classList.remove('d-none');
    document.getElementById('loginErrorText').textContent = 'Isi email & sandi.';
    return;
  }

  const account = DEMO_ACCOUNTS[email];
  if (!account || account.pass !== password) {
    errBox.classList.remove('d-none');
    document.getElementById('loginErrorText').textContent = 'Email atau sandi salah.';
    return;
  }

  const sessionData = { email, role: account.role, name: account.name, loggedInAt: Date.now() };
  saveActiveSession(sessionData);

  routeToRoleWorkspace(sessionData);
  notifyToast(`Halo, ${account.name}`, `${account.role.toUpperCase()}`);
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

export function logoutSession() {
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
