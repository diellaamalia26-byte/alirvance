/**
- Warga role workspace: home dashboard, river map, guided flood reporting wizard, and history.
 */

import { emit, on } from '../core/events.js';
import { getActiveSession } from '../core/session.js';
import {
  getPredictedLevel,
  getStatusInfo,
  isRiverGawat,
  logActivity,
  persistState,
  state,
  uiFlags
} from '../core/state.js';
import {
  notifyToast,
  refreshIcons,
  renderBadge,
  requestBrowserNotificationPermission,
  syncFcmRegistrationIfPermitted,
  toggleRoleSidebar,
  updateNotificationPermissionUI
} from '../core/ui.js';
import {
  createSurabayaThreeScene,
  resizeViewer,
  updateAll3DViewers,
  viewers
} from '../features/three-scenes.js';
import { detectReportLocationByGps, resetReportGpsStatus } from '../features/report-gps.js';

let wargaShowAllRivers = false;
let wargaTempPhoto = '';

const ALERTED_SESSION_KEY = 'alirvance_alerted_gawat_ids';
let lastAlertedGawatIds = new Set(
  JSON.parse(sessionStorage.getItem(ALERTED_SESSION_KEY) || '[]')
);

function saveAlertedGawatIds() {
  sessionStorage.setItem(ALERTED_SESSION_KEY, JSON.stringify([...lastAlertedGawatIds]));
}

function getAuthHeaders(extra = {}) {
  const session = getActiveSession();
  const token = session && session.token ? session.token : localStorage.getItem('alirvance_token') || '';
  const headers = { 'Content-Type': 'application/json', ...extra };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function syncWargaFcmTokenToServer(explicitToken = null) {
  try {
    const token =
      explicitToken ||
      (await syncFcmRegistrationIfPermitted()) ||
      localStorage.getItem('alirvance_fcm_token');
    if (!token) return;
    await fetch('/api/fcm-token', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ token, role: 'warga' })
    });
  } catch (err) {
    console.warn('Sinkronisasi token FCM gagal:', err);
  }
}

export function setWargaShowAllRivers(showAll) {
  wargaShowAllRivers = !!showAll;
  renderWargaHome();
}

export async function requestWargaNotificationPermission() {
  const perm = await requestBrowserNotificationPermission();
  if (perm === 'granted') {
    await syncWargaFcmTokenToServer();
  }
  return perm;
}

function syncLocalRegisteredPassword(password) {
  const session = getActiveSession();
  const email = session && session.email ? String(session.email).trim().toLowerCase() : '';
  if (!email) return false;
  try {
    const raw = localStorage.getItem('alirvance_registered_users_v1');
    const users = raw ? JSON.parse(raw) : {};
    users[email] = {
      ...(users[email] || { name: session.name || email.split('@')[0], role: session.role || 'warga' }),
      pass: password
    };
    localStorage.setItem('alirvance_registered_users_v1', JSON.stringify(users));
    return true;
  } catch {
    return false;
  }
}

export async function saveWargaManualPassword(e) {
  e.preventDefault();
  const input = document.getElementById('wargaNewManualPassword');
  const btn = document.getElementById('btnSaveManualPass');
  if (!input) return;

  const password = input.value;
  if (password.length < 8 || password.length > 128) {
    notifyToast('Kata Sandi Pendek', 'Kata sandi harus berisi 8–128 karakter.');
    return;
  }

  const session = getActiveSession();
  if (btn) btn.disabled = true;
  try {
    const res = await fetch('/api/set-password', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ password })
    });
    if (res.status === 404 || res.status === 405) {
      throw new Error('STATIC_HOSTING');
    }
    const data = await res.json().catch(() => null);
    if (!data) {
      throw new Error('STATIC_HOSTING');
    }
    if (!res.ok) {
      if (res.status === 401 && (!session || !session.token) && syncLocalRegisteredPassword(password)) {
        input.value = '';
        notifyToast('Kata Sandi Tersimpan', 'Kata sandi baru siap dipakai untuk login manual.');
        return;
      }
      notifyToast('Gagal Menyimpan', data.error || 'Tidak dapat menyimpan kata sandi.');
      return;
    }
    syncLocalRegisteredPassword(password);
    input.value = '';
    notifyToast('Kata Sandi Tersimpan', 'Sekarang Anda juga bisa login manual memakai email & kata sandi.');
  } catch (err) {
    if (syncLocalRegisteredPassword(password)) {
      input.value = '';
      notifyToast('Kata Sandi Tersimpan', 'Kata sandi baru siap dipakai untuk login manual.');
    } else {
      notifyToast('Koneksi Bermasalah', 'Gagal menghubungi server untuk menyimpan kata sandi.');
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

export function clearWargaPhotoPreview() {
  wargaTempPhoto = '';
  const input = document.getElementById('wRepPhoto');
  const box = document.getElementById('wRepPhotoBox');
  const img = document.getElementById('wRepPhotoImg');
  const notice = document.getElementById('wargaPhotoStorageNotice');
  if (input) input.value = '';
  if (img) img.src = '';
  if (box) box.classList.add('d-none');
  if (notice) {
    notice.textContent = 'Izinkan akses penyimpanan/galeri untuk memilih foto (JPG, PNG, WEBP).';
    notice.className = 'form-text text-muted';
  }
}

export function updateWargaTopbarHeader() {
  const titleEl = document.getElementById('wargaTopbarTitle');
  const badgeEl = document.getElementById('wargaTopbarBadge');
  if (!titleEl || !badgeEl) return;

  if (uiFlags.currentWargaTab === 'peta') {
    const s = state.sensors.find((x) => x.id === state.selectedSensorId) || state.sensors[0];
    const st = getStatusInfo(s);
    titleEl.textContent = `${s.river} - ${s.label}`;
    badgeEl.innerHTML = renderBadge(st.key, st.wargaLabel);
    badgeEl.classList.remove('d-none');
  } else {
    titleEl.textContent = 'Warga Surabaya';
    badgeEl.innerHTML = '';
    badgeEl.classList.add('d-none');
  }
}

export function switchWargaTab(tab) {
  uiFlags.currentWargaTab = tab;
  document.querySelectorAll('.warga-pane').forEach((p) => p.classList.add('d-none-view'));
  document.getElementById(`warga-tab-${tab}`).classList.remove('d-none-view');
  document
    .querySelectorAll('#wargaSidebar .rail-nav-btn')
    .forEach((b) => b.classList.toggle('active', b.dataset.wtab === tab));
  toggleRoleSidebar('wargaSidebar', false);

  updateWargaTopbarHeader();
  updateNotificationPermissionUI();
  syncWargaFcmTokenToServer();

  if (tab === 'beranda') {
    if (!viewers.wargaMini) {
      viewers.wargaMini = createSurabayaThreeScene('wargaMiniMapContainer', {
        mode: 'riverMap',
        autoRotate: true
      });
    }
    setTimeout(() => resizeViewer('wargaMini'), 50);
    renderWargaHome();
  } else if (tab === 'peta') {
    if (!viewers.wargaFull) {
      viewers.wargaFull = createSurabayaThreeScene('wargaFullMapContainer', { mode: 'riverMap' });
    }
    setTimeout(() => {
      resizeViewer('wargaFull');
      renderWargaMapDetails();
    }, 50);
  } else if (tab === 'lapor') {
    const photoInput = document.getElementById('wRepPhoto');
    if (photoInput) photoInput.disabled = false;
    const locInput = document.getElementById('wRepLocation');
    if (locInput && !locInput.value.trim()) {
      detectReportLocationByGps(true);
    }
  } else if (tab === 'riwayat') {
    renderWargaHistory();
  }
  refreshIcons();
}

export function renderWargaHome() {
  const gawatSensors = state.sensors.filter(isRiverGawat).sort((a, b) => b.waterLevel - a.waterLevel);

  const wargaShell = document.getElementById('wargaShell');
  const isWargaVisible = wargaShell && !wargaShell.classList.contains('d-none-view');

  if (isWargaVisible && gawatSensors.length > 0) {
    const newGawat = gawatSensors.filter((s) => !lastAlertedGawatIds.has(s.id));
    if (newGawat.length > 0) {
      newGawat.forEach((s) => lastAlertedGawatIds.add(s.id));
      saveAlertedGawatIds();

      if (newGawat.length === 1) {
        const s = newGawat[0];
        notifyToast(
          `Peringatan Dini: ${s.river}`,
          `TMA mencapai ${s.waterLevel} cm di ${s.location}. Waspada genangan!`,
          true
        );
      } else {
        const names = newGawat.map((s) => `${s.river} (${s.waterLevel} cm)`).join(', ');
        notifyToast(
          `Peringatan Dini: ${newGawat.length} Sungai Status Gawat`,
          `${names}. Cek daftar sungai di Beranda.`,
          true
        );
      }
    }
  }

  const listEl = document.getElementById('wargaNearbyRowsList');
  if (listEl) {
    const sortedSensors = [...state.sensors].sort((a, b) => b.waterLevel - a.waterLevel);
    const visibleList = wargaShowAllRivers ? sortedSensors : sortedSensors.slice(0, 3);

    const filterHeaderHtml = `
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-2 mb-2 border-bottom">
        <span class="small text-muted"><strong>${visibleList.length}</strong> / ${sortedSensors.length} sungai</span>
        <div class="d-flex flex-wrap gap-1.5">
          <button type="button" class="btn-alv-ghost btn-sm py-0.5 px-2 ${!wargaShowAllRivers ? 'active' : ''}" style="font-size:0.74rem;" onclick="setWargaShowAllRivers(false)">3</button>
          <button type="button" class="btn-alv-ghost btn-sm py-0.5 px-2 ${wargaShowAllRivers ? 'active' : ''}" style="font-size:0.74rem;" onclick="setWargaShowAllRivers(true)">15</button>
          <button type="button" class="btn-alv-damkar btn-sm py-0.5 px-2" style="font-size:0.74rem;" onclick="setWargaShowAllRivers(true)">Gawat (${gawatSensors.length})</button>
        </div>
      </div>
    `;

    const rowsHtml = visibleList
      .map((s) => {
        const ist = getStatusInfo(s);
        const p3 = getPredictedLevel(s, 3);
        const gawat = isRiverGawat(s);
        return `<div class="clean-activity-row" style="${gawat ? 'border-left: 3px solid ' + ist.color + '; background: #FFFDF7;' : ''}" onclick="selectGlobalSensor('${s.id}'); switchWargaTab('peta');">
        <div class="d-flex align-items-center gap-3">
          <div class="row-circle-icon" style="${gawat ? 'background:#FEF3C7;color:' + ist.color + ';' : ''}"><i data-lucide="waves" style="width:18px;height:18px;"></i></div>
          <div>
            <div class="fw-bold small">${s.river} <span class="text-muted fw-normal">- ${s.label}</span></div>
            <div class="text-muted" style="font-size: 0.75rem;">${s.location} - +3j: <strong>${p3} cm</strong></div>
          </div>
        </div>
        <div class="d-flex align-items-center gap-3">
          ${renderBadge(ist.key, ist.wargaLabel)}
          <span class="mono fw-bold small d-none sm:inline">${s.waterLevel} cm</span>
        </div>
      </div>`;
      })
      .join('');

    listEl.innerHTML = filterHeaderHtml + rowsHtml;
  }

  const zoneEl = document.getElementById('wargaFloodZoneList');
  if (zoneEl) {
    zoneEl.innerHTML = (gawatSensors.length > 0 ? gawatSensors : state.sensors.slice(0, 3))
      .slice(0, 3)
      .map((s) => {
        const ist = getStatusInfo(s);
        return `<div class="p-2.5 rounded-3 bg-white">
          <div class="d-flex justify-content-between align-items-center">
            <span class="fw-bold small">${s.river}</span>
            <span class="mono small fw-bold" style="color:${ist.color};">${s.waterLevel} cm</span>
          </div>
          <div class="text-muted" style="font-size: 0.74rem;">${s.floodZoneInfo}</div>
        </div>`;
      })
      .join('');
  }
  refreshIcons();
}

export function focusWargaMapToSensor(sensor) {
  const v = viewers.wargaFull;
  if (!v || !sensor) return;
  if (typeof v.focusSensor === 'function') {
    v.focusSensor(sensor);
    return;
  }
  if (!sensor.coords) return;
  const [x, z] = sensor.coords;
  v.controls.target.set(x, 0.5, z);
  v.camera.position.set(x, 12.5, z + 12.5);
  v.controls.update();
}

export function handleWargaMapSearch(sensorId) {
  if (!sensorId) return;
  state.selectedSensorId = sensorId;
  renderWargaMapDetails();
  updateAll3DViewers();
  const s = state.sensors.find((x) => x.id === sensorId);
  if (s) focusWargaMapToSensor(s);
}

export function renderWargaMapDetails() {
  const s = state.sensors.find((x) => x.id === state.selectedSensorId) || state.sensors[0];
  const p3 = getPredictedLevel(s, 3);

  updateWargaTopbarHeader();

  const sel = document.getElementById('wargaMapRiverSelect');
  if (sel) {
    sel.innerHTML = state.sensors
      .map((item) => {
        const shortPos = item.label.replace(/^Pos\s+/i, '').trim();
        const optionLabel = item.river.toLowerCase().includes(shortPos.toLowerCase())
          ? item.river
          : `${item.river} (${shortPos})`;
        return `<option value="${item.id}" ${item.id === s.id ? 'selected' : ''}>${optionLabel}</option>`;
      })
      .join('');
  }

  const tmaEl = document.getElementById('wargaSelectedLocTma');
  if (tmaEl) tmaEl.textContent = `${s.waterLevel} cm`;

  const forecastEl = document.getElementById('wargaSelectedLocForecast');
  if (forecastEl) forecastEl.textContent = `+3j: ${p3} cm`;

  const addrEl = document.getElementById('wargaSelectedLocAddr');
  if (addrEl) addrEl.textContent = `${s.location} - ${s.density}`;

  const noteEl = document.getElementById('wargaSelectedLocNote');
  if (noteEl) noteEl.textContent = s.floodZoneInfo;

  focusWargaMapToSensor(s);
}

export function toggleWargaMapViewMode(mode) {
  const v = viewers.wargaFull;
  if (!v) return;
  if (typeof v.focusSensor === 'function') {
    const s = state.sensors.find((x) => x.id === state.selectedSensorId) || state.sensors[0];
    v.focusSensor(s, mode);
    return;
  }
  if (typeof v.setViewMode === 'function') {
    v.setViewMode(mode);
    return;
  }
  v.controls.target.set(0, 0, 0);
  v.camera.position.set(0, mode === '2d' ? 24 : 16.5, mode === '2d' ? 0.01 : 17.5);
  v.controls.update();
}

export function toggleCrowdedWarningHint(val) {
  const isCrowded = val.includes('Ramai') || val.includes('Padat');
  document.getElementById('crowdedAreaAlertNote').classList.toggle('d-none', !isCrowded);
}

export function goToWargaStep(step) {
  if (step === 2) {
    const loc = document.getElementById('wRepLocation').value;
    if (!loc) {
      notifyToast('Pilih Lokasi', 'Pilih lokasi banjir.');
      return;
    }
    const photoInput = document.getElementById('wRepPhoto');
    if (photoInput) photoInput.disabled = false;
  }
  [1, 2, 3].forEach((n) => {
    document.getElementById(`wargaReportStep${n}`).classList.toggle('d-none-view', n !== step);
    document.getElementById(`wStepPill${n}`).classList.toggle('active', n <= step);
  });
  refreshIcons();
}

function compressImageFileToDataUrl(file, maxSide = 960, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => reject(new Error('File gambar tidak valid.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width > height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function handleWargaPhotoPreview(e) {
  const f = e.target.files && e.target.files[0];
  const notice = document.getElementById('wargaPhotoStorageNotice');
  if (!f) {
    if (notice) {
      notice.textContent = 'Izinkan akses penyimpanan/galeri untuk memilih foto (JPG, PNG, WEBP).';
      notice.className = 'form-text text-muted';
    }
    return;
  }
  if (!f.type.startsWith('image/')) {
    notifyToast('Format Tidak Didukung', 'Pilih file gambar (JPG, PNG, atau WEBP).');
    e.target.value = '';
    return;
  }
  if (f.size > 8 * 1024 * 1024) {
    notifyToast('Ukuran Terlalu Besar', 'Maksimal ukuran foto adalah 8 MB.');
    e.target.value = '';
    return;
  }

  try {
    wargaTempPhoto = await compressImageFileToDataUrl(f);
    document.getElementById('wRepPhotoImg').src = wargaTempPhoto;
    document.getElementById('wRepPhotoBox').classList.remove('d-none');
    if (notice) {
      notice.textContent = `Foto siap dikirim: ${f.name}`;
      notice.className = 'form-text text-success';
    }
  } catch (err) {
    notifyToast('Gagal Memproses Foto', err.message || 'File gambar rusak atau tidak dapat dibaca.');
  }
}

export async function submitWargaReport(e) {
  e.preventDefault();
  const desc = document.getElementById('wRepDesc').value.trim();
  if (!desc) {
    notifyToast('Kosong', 'Isi keterangan banjir.');
    return;
  }

  const submitBtn = document.getElementById('btnWargaSubmitReport');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Mengirim...';
  }

  try {
    let savedPhotoRef = wargaTempPhoto;
    if (wargaTempPhoto && wargaTempPhoto.startsWith('data:image/')) {
      try {
        const uploadRes = await fetch('/api/uploads', {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ dataUrl: wargaTempPhoto })
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          if (uploadData && uploadData.path) {
            savedPhotoRef = uploadData.path;
          }
        }
      } catch (uploadErr) {
        console.warn('Upload foto ke Firestore dilewati, memakai data lokal:', uploadErr);
      }
    }

    const session = getActiveSession();
    const loc = document.getElementById('wRepLocation').value;
    const density = document.getElementById('wRepDensity').value;
    const isCrowded = density.includes('Ramai') || density.includes('Padat');
    uiFlags.lastSubmittedReportLocation = loc;

    const repId = 'BJR-' + Math.floor(305 + Math.random() * 600);
    state.reports.unshift({
      id: repId,
      reporter: session ? session.name : 'Warga',
      location: loc,
      density,
      isCrowded,
      category: document.getElementById('wRepCategory').value,
      desc,
      status: 'Baru',
      time: 'Baru saja',
      photo: savedPhotoRef
    });
    logActivity('Lapor', `${repId} - ${loc}`);
    persistState();
    emit('reports:changed');

    document.getElementById('btnStep3CallDamkar').classList.toggle('d-none', !isCrowded);
    document.getElementById('wargaStep3Subtext').textContent = `${loc} - ${density}`;

    goToWargaStep(3);
    notifyToast('Terkirim', `Laporan ${repId} tersimpan.`);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Kirim';
    }
  }
}

export function resetWargaReportWizard() {
  document.getElementById('wargaGuidedReportForm').reset();
  clearWargaPhotoPreview();
  resetReportGpsStatus();
  goToWargaStep(1);
  detectReportLocationByGps(true);
}

export function renderWargaHistory() {
  const listEl = document.getElementById('wargaHistoryList');
  if (!listEl) return;
  listEl.innerHTML = state.reports
    .map(
      (r) => `
    <div class="clean-activity-row border px-3">
      <div class="d-flex align-items-center gap-3">
        <div class="row-circle-icon"><i data-lucide="waves" style="width:17px;height:17px;"></i></div>
        <div>
          <div class="fw-bold small"><span class="mono" style="color:var(--teal-primary);">${r.id}</span> - ${r.location}</div>
          <div class="text-muted" style="font-size: 0.77rem;">${r.category} - <strong>${r.density}</strong> - ${r.desc}</div>
        </div>
      </div>
      <div class="text-end d-flex flex-column align-items-end gap-1">
        ${renderBadge(r.status === 'Selesai' ? 'normal' : r.status === 'Damkar Meluncur' ? 'bahaya' : 'waspada', r.status)}
        ${r.isCrowded && r.status !== 'Damkar Meluncur' && r.status !== 'Selesai' ? `<button class="btn-alv-damkar btn-sm py-0.5 px-2.5" style="font-size:0.72rem;" onclick="event.stopPropagation(); openDamkarModal('${r.location}', '${r.category}')">112</button>` : ''}
      </div>
    </div>
  `
    )
    .join('');
  refreshIcons();
}

window.requestWargaNotificationPermission = requestWargaNotificationPermission;
window.saveWargaManualPassword = saveWargaManualPassword;
window.clearWargaPhotoPreview = clearWargaPhotoPreview;

on('sensor:selected', () => renderWargaMapDetails());
on('reports:changed', () => renderWargaHistory());
on('weather:updated', () => {
  if (uiFlags.currentWargaTab === 'beranda') renderWargaHome();
  if (uiFlags.currentWargaTab === 'peta') renderWargaMapDetails();
});
on('storage:synced', (session) => {
  if (session?.role !== 'warga') return;
  syncWargaFcmTokenToServer();
  if (uiFlags.currentWargaTab === 'beranda') renderWargaHome();
  else if (uiFlags.currentWargaTab === 'peta') renderWargaMapDetails();
  else if (uiFlags.currentWargaTab === 'riwayat') renderWargaHistory();
});