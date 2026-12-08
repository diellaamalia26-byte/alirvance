/**
 * ALIRVANCE application entry point: mounts HTML partials, binds global handlers,
 * initializes telemetry/weather sync, and routes to the active workspace.
 */

import {
  exitLoginToPublic,
  fillDemoCredentials,
  handleLoginSubmit,
  handleRegisterSubmit,
  logoutSession,
  openLoginPage,
  routeToRoleWorkspace,
  showPublicPage,
  switchAuthMode,
  togglePasswordVisibility
} from './core/auth.js';
import { getActiveSession } from './core/session.js';
import { selectGlobalSensor } from './core/state.js';
import { notifyToast, refreshIcons, toggleRoleSidebar } from './core/ui.js';
import { loadViewPartials } from './core/views.js';
import {
  completeDamkarDispatch,
  confirmDamkarDispatch,
  openDamkarFromLastReport,
  openDamkarModal,
  triggerDamkarForSelectedStation
} from './features/damkar.js';
import { detectReportLocationByGps } from './features/report-gps.js';
import { resizeViewer, viewers } from './features/three-scenes.js';
import {
  initCrossTabStorageSync,
  startRealtimeClockAndWeather
} from './features/weather-sync.js';
import {
  applyThresholdSettings,
  assignNewOfficerTask,
  changeAdminReportStatus,
  controlFullMap,
  downloadTelemetrySummary,
  filterFullMapMarkers,
  processNextFloodReport,
  processPriorityFloodReport,
  renderAdminReportsTable,
  renderAdminSensorTable,
  resetAllDemoStorage,
  resetSensorsNormal,
  setFullMapMode,
  setOverviewMapMode,
  setWaterLevelManual,
  startFloodSimulation,
  stepCutawayWater,
  stopFloodSimulation,
  switchAdminTab,
  toggleCutawayConcreteCover,
  toggleFloodProneLayer,
  undoLastReportStatus
} from './roles/admin.js';
import {
  completePetugasInspection,
  previewOfficerPhoto,
  startOfficerInspection,
  switchPetugasTab
} from './roles/petugas.js';
import {
  goToWargaStep,
  handleWargaMapSearch,
  handleWargaPhotoPreview,
  resetWargaReportWizard,
  setWargaShowAllRivers,
  submitWargaReport,
  switchWargaTab,
  toggleCrowdedWarningHint,
  toggleWargaMapViewMode
} from './roles/warga.js';

function handleGoogleRegisterFallback() {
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

function registerGlobalHandlers() {
  Object.assign(window, {
    // Shared UI & State
    notifyToast,
    toggleRoleSidebar,
    selectGlobalSensor,

    // Auth & Navigation
    showPublicPage,
    openLoginPage,
    exitLoginToPublic,
    switchAuthMode,
    fillDemoCredentials,
    togglePasswordVisibility,
    handleLoginSubmit,
    handleRegisterSubmit,
    handleGoogleRegister: handleGoogleRegisterFallback,
    logoutSession,

    // Damkar 112
    openDamkarModal,
    triggerDamkarForSelectedStation,
    openDamkarFromLastReport,
    confirmDamkarDispatch,
    completeDamkarDispatch,

    // Warga
    switchWargaTab,
    setWargaShowAllRivers,
    handleWargaMapSearch,
    toggleWargaMapViewMode,
    toggleCrowdedWarningHint,
    goToWargaStep,
    handleWargaPhotoPreview,
    submitWargaReport,
    resetWargaReportWizard,
    detectReportLocationByGps,

    // Admin
    switchAdminTab,
    downloadTelemetrySummary,
    setOverviewMapMode,
    setFullMapMode,
    toggleFloodProneLayer,
    filterFullMapMarkers,
    controlFullMap,
    setWaterLevelManual,
    startFloodSimulation,
    stopFloodSimulation,
    resetSensorsNormal,
    toggleCutawayConcreteCover,
    stepCutawayWater,
    renderAdminSensorTable,
    applyThresholdSettings,
    processNextFloodReport,
    processPriorityFloodReport,
    undoLastReportStatus,
    renderAdminReportsTable,
    changeAdminReportStatus,
    assignNewOfficerTask,
    resetAllDemoStorage,

    // Petugas
    switchPetugasTab,
    startOfficerInspection,
    previewOfficerPhoto,
    completePetugasInspection
  });
}

function initWargaPoskoRouteWidget() {
  const DATA_POSKO = {
    'posko-wonokromo': {
      nama: 'Posko Rayon IV Wonokromo',
      alamat: 'Jl. Joyoboyo No. 1, Wonokromo',
      jalur: 'Jl. Raya Darmo / Wonokromo → Jl. Joyoboyo (akses utama aman)',
      eta: '±5 mnt (1,8 km)',
      queryMaps: 'Posko+Rayon+IV+Wonokromo+Surabaya'
    },
    'posko-rungkut': {
      nama: 'Posko Rayon III Rungkut',
      alamat: 'Jl. Rungkut Industri Raya, Surabaya',
      jalur: 'Jl. Raya Rungkut Menanggal → Jl. Rungkut Industri',
      eta: '±6 mnt (2,4 km)',
      queryMaps: 'Posko+Rayon+III+Rungkut+Surabaya'
    },
    'posko-wiyung': {
      nama: 'Posko Rayon V Wiyung',
      alamat: 'Jl. Raya Menganti Wiyung, Surabaya',
      jalur: 'Jl. Gunungsari → Jl. Raya Menganti Wiyung',
      eta: '±8 mnt (3,2 km)',
      queryMaps: 'Posko+Rayon+V+Wiyung+Surabaya'
    },
    'posko-pasarturi': {
      nama: 'Posko Rayon I Pasar Turi',
      alamat: 'Jl. Pasar Turi No. 21, Surabaya',
      jalur: 'Jl. Gubeng Pojok → Jl. Tembaan → Jl. Pasar Turi',
      eta: '±7 mnt (2,9 km)',
      queryMaps: 'Posko+Rayon+I+Pasar+Turi+Surabaya'
    }
  };

  function ensureCardMounted() {
    const wargaRoot = document.getElementById('role-warga');
    if (!wargaRoot || document.getElementById('warga-posko-route-card')) return;

    const targetBtn = Array.from(wargaRoot.querySelectorAll('button')).find((b) =>
      b.textContent.includes('Eskalasi 112')
    );
    const anchorBlock = targetBtn
      ? targetBtn.closest('.row, .card, .section-card, div.mt-3, div.d-flex')
      : null;
    if (!anchorBlock || !anchorBlock.parentElement) return;

    const card = document.createElement('div');
    card.id = 'warga-posko-route-card';
    card.className = 'border rounded-4 p-3 mt-3 bg-light';
    card.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <div>
          <span class="badge bg-info-subtle text-dark fw-semibold mb-1">Evakuasi & Posko</span>
          <h6 class="fw-bold mb-0">Pencarian Rute Menuju Posko Terdekat</h6>
        </div>
        <span class="small fw-semibold text-secondary" id="warga-posko-eta">Estimasi: ±5 mnt (1,8 km)</span>
      </div>
      <div class="row g-2 align-items-end">
        <div class="col-md-5">
          <label for="warga-asal-lokasi" class="form-label small text-muted mb-1">Titik Awal Warga</label>
          <select id="warga-asal-lokasi" class="form-select form-select-sm bg-white">
            <option value="Wonokromo / Jagir">Wonokromo / Jagir</option>
            <option value="Rungkut Menanggal / Gunung Anyar">Rungkut Menanggal / Gunung Anyar</option>
            <option value="Gunungsari / Ketintang">Gunungsari / Ketintang</option>
            <option value="Kertajaya / Gubeng">Kertajaya / Gubeng</option>
            <option value="Krembangan / Dupak">Krembangan / Dupak</option>
          </select>
        </div>
        <div class="col-md-5">
          <label for="warga-tujuan-posko" class="form-label small text-muted mb-1">Posko Tujuan</label>
          <select id="warga-tujuan-posko" class="form-select form-select-sm bg-white">
            <option value="posko-wonokromo">Posko Rayon IV Wonokromo (Jl. Joyoboyo)</option>
            <option value="posko-rungkut">Posko Rayon III Rungkut (Jl. Rungkut Industri)</option>
            <option value="posko-wiyung">Posko Rayon V Wiyung (Jl. Raya Menganti)</option>
            <option value="posko-pasarturi">Posko Rayon I Pasar Turi (Jl. Pasar Turi)</option>
          </select>
        </div>
        <div class="col-md-2 d-grid">
          <button type="button" id="btn-cari-rute-posko" class="btn btn-sm btn-success fw-semibold">Cari Rute</button>
        </div>
      </div>
      <div class="mt-3 p-3 rounded-3 bg-white border d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <div class="fw-semibold small text-dark" id="warga-rute-judul">Wonokromo / Jagir → Posko Rayon IV Wonokromo</div>
          <div class="small text-muted" id="warga-rute-jalur">Jalur aman: Jl. Raya Darmo / Wonokromo → Jl. Joyoboyo (akses utama aman)</div>
        </div>
        <a id="warga-rute-maps-link"
           href="https://www.google.com/maps/dir/?api=1&origin=Wonokromo+Surabaya&destination=Posko+Rayon+IV+Wonokromo+Surabaya"
           target="_blank" rel="noopener"
           class="btn btn-outline-success btn-sm rounded-pill px-3">Buka Peta Rute</a>
      </div>
    `;

    anchorBlock.insertAdjacentElement('afterend', card);

    const asalEl = document.getElementById('warga-asal-lokasi');
    const poskoEl = document.getElementById('warga-tujuan-posko');
    const btnCari = document.getElementById('btn-cari-rute-posko');
    const judulEl = document.getElementById('warga-rute-judul');
    const jalurEl = document.getElementById('warga-rute-jalur');
    const etaEl = document.getElementById('warga-posko-eta');
    const linkEl = document.getElementById('warga-rute-maps-link');

    function updateRute() {
      const asal = asalEl.value;
      const posko = DATA_POSKO[poskoEl.value] || DATA_POSKO['posko-wonokromo'];
      judulEl.textContent = `${asal} → ${posko.nama}`;
      jalurEl.textContent = `Jalur aman: ${posko.jalur} • ${posko.alamat}`;
      etaEl.textContent = `Estimasi: ${posko.eta}`;
      linkEl.href = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(asal + ' Surabaya')}&destination=${posko.queryMaps}`;
    }

    btnCari.addEventListener('click', updateRute);
    asalEl.addEventListener('change', updateRute);
    poskoEl.addEventListener('change', updateRute);
  }

  setInterval(ensureCardMounted, 500);
}

async function bootstrapApp() {
  if (document.readyState === 'loading') {
    await new Promise((resolve) => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  }

  try {
    await loadViewPartials();
  } catch (err) {
    notifyToast('Gagal Memuat Tampilan', 'Jalankan aplikasi melalui python server.py (http://127.0.0.1:8000).', true);
    return;
  }

  registerGlobalHandlers();
  initCrossTabStorageSync();
  window.addEventListener('resize', () => {
    Object.keys(viewers).forEach((k) => resizeViewer(k));
  });

  refreshIcons();
  startRealtimeClockAndWeather();
  initWargaPoskoRouteWidget();

  const existingSession = getActiveSession();
  if (existingSession) {
    routeToRoleWorkspace(existingSession);
  } else {
    showPublicPage('landing');
  }
}

bootstrapApp();