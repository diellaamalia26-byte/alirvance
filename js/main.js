/**
 * ALIRVANCE application entry point: mounts HTML partials, binds global handlers,
 * initializes telemetry/weather sync, and routes to the active workspace.
 */

import {
  exitLoginToPublic,
  fillDemoCredentials,
  handleLoginSubmit,
  logoutSession,
  openLoginPage,
  routeToRoleWorkspace,
  showPublicPage,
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
    fillDemoCredentials,
    togglePasswordVisibility,
    handleLoginSubmit,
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

  const existingSession = getActiveSession();
  if (existingSession) {
    routeToRoleWorkspace(existingSession);
  } else {
    showPublicPage('landing');
  }
}

bootstrapApp();
