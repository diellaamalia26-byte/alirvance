/**
 * Admin command center: overview, 3D maps, Chart.js hydrographs, flood simulation,
 * sluice gate cutaway, IoT 3D hardware twin, 6 Data Structures showcase,
 * sensor thresholds, FIFO/priority report queue, undo stack, and tasks.
 */

import { ADMIN_TITLES } from '../config/constants.js';
import { emit, on } from '../core/events.js';
import {
  getPredictedLevel,
  getStatusInfo,
  isRiverGawat,
  logActivity,
  persistState,
  reportUndoStack,
  resetStateToInitial,
  state,
  uiFlags
} from '../core/state.js';
import { notifyToast, refreshIcons, renderBadge, toggleRoleSidebar } from '../core/ui.js';
import {
  demoInsertLinkedListNode,
  demoPropagateGraphFlood,
  demoPushStack,
  renderDataStructuresTab
} from '../features/data-structures.js';
import {
  initIotHardwareViewer,
  pingAllIotDevices,
  syncIotHardwareView,
  toggleIotHardwareCasing
} from '../features/iot-hardware.js';
import {
  createSurabayaThreeScene,
  resizeViewer,
  updateAll3DViewers,
  viewers
} from '../features/three-scenes.js';
import { fetchLiveSurabayaWeather, liveWeatherSurabaya } from '../features/weather-sync.js';

let overviewTrendChart = null;
let floodHydroChart = null;
let floodSimTimer = null;

window.toggleIotHardwareCasing = toggleIotHardwareCasing;
window.pingAllIotDevices = pingAllIotDevices;
window.renderDataStructuresTab = renderDataStructuresTab;
window.demoPushStack = demoPushStack;
window.demoInsertLinkedListNode = demoInsertLinkedListNode;
window.demoPropagateGraphFlood = demoPropagateGraphFlood;

export function switchAdminTab(tab) {
  document.querySelectorAll('.admin-pane').forEach((p) => p.classList.add('d-none-view'));
  document.getElementById(`admin-tab-${tab}`).classList.remove('d-none-view');
  document
    .querySelectorAll('#adminSidebar .rail-nav-btn')
    .forEach((b) => b.classList.toggle('active', b.dataset.atab === tab));
  if (document.getElementById('adminHeaderTitle')) {
    document.getElementById('adminHeaderTitle').textContent =
      tab === 'iot'
        ? 'Node IoT & Alat Sensor'
        : tab === 'strukturdata'
          ? 'Implementasi Struktur Data'
          : ADMIN_TITLES[tab] || 'Monitoring Sungai';
  }
  toggleRoleSidebar('adminSidebar', false);

  if (tab === 'overview') {
    if (!viewers.adminOverview) {
      viewers.adminOverview = createSurabayaThreeScene('adminOverviewMapViewport', { mode: 'riverMap' });
    }
    setTimeout(() => resizeViewer('adminOverview'), 50);
    initOverviewChart();
    syncAdminViews();
  } else if (tab === 'map3d') {
    if (!viewers.adminFull) {
      viewers.adminFull = createSurabayaThreeScene('adminFullMapViewport', { mode: 'riverMap' });
    }
    setTimeout(() => resizeViewer('adminFull'), 50);
    syncAdminViews();
  } else if (tab === 'flood') {
    initFloodHydroChart();
    syncAdminViews();
  } else if (tab === 'drainage') {
    if (!viewers.cutaway) {
      viewers.cutaway = createSurabayaThreeScene('adminCutawayViewport', { mode: 'cutaway' });
    }
    setTimeout(() => resizeViewer('cutaway'), 50);
    syncAdminViews();
  } else if (tab === 'iot') {
    initIotHardwareViewer();
    syncIotHardwareView();
  } else if (tab === 'strukturdata') {
    renderDataStructuresTab();
  } else if (tab === 'sensor') {
    renderAdminSensorTable();
  } else if (tab === 'laporan') {
    renderAdminReportsTable();
  }
  refreshIcons();
}

export function downloadTelemetrySummary() {
  notifyToast('Rekap TMA', 'Data 15 sungai siap.');
}

export function initOverviewChart() {
  if (overviewTrendChart || typeof window.Chart === 'undefined') return;
  const ctx = document.getElementById('adminOverviewTrendChart').getContext('2d');
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'];
  overviewTrendChart = new window.Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'TMA (cm)',
          data: state.sensors[0].history,
          backgroundColor: labels.map((_, i) => (i === 8 ? '#F6D465' : '#DFF1F6')),
          borderRadius: 8,
          borderSkipped: false,
          barPercentage: 0.56
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { min: 50, max: 280, grid: { color: '#F1F7F8' }, border: { display: false } },
        x: { grid: { display: false }, border: { display: false } }
      }
    }
  });
}

export function initFloodHydroChart() {
  if (floodHydroChart || typeof window.Chart === 'undefined') return;
  const ctx = document.getElementById('floodMainHydrograph').getContext('2d');
  floodHydroChart = new window.Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['-6j', '-5j', '-4j', '-3j', '-2j', '-1j', 'Kini', '+1j', '+2j', '+3j', '+4j', '+5j', '+6j'],
      datasets: [
        {
          label: 'TMA (cm)',
          data: [],
          backgroundColor: [],
          borderRadius: 8,
          barPercentage: 0.58
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { min: 50, max: 285, grid: { color: '#F1F7F8' }, border: { display: false } },
        x: { grid: { display: false }, border: { display: false } }
      }
    }
  });
}

export function renderActivityLinkedList() {
  const listEl = document.getElementById('activityLinkedListView');
  const countEl = document.getElementById('activityListCount');
  if (!listEl) return;

  const acts = state.activities || [];
  if (countEl) countEl.textContent = `${acts.length}`;
  listEl.innerHTML =
    acts.length === 0
      ? `<div class="small text-muted">Belum ada aktivitas.</div>`
      : acts
          .slice(0, 3)
          .map(
            (a) => `
      <div class="d-flex justify-content-between align-items-center px-3 py-2 rounded-3" style="background: var(--bg-canvas);">
        <div class="small text-truncate">
          <span class="badge bg-white text-dark border me-2">${a.type}</span>
          <span>${a.detail}</span>
        </div>
        <span class="small text-muted text-nowrap ms-2" style="font-size: 0.74rem;">${a.time}</span>
      </div>
    `
          )
          .join('');
}

export function syncAdminViews() {
  persistState();
  const selected = state.sensors.find((x) => x.id === state.selectedSensorId) || state.sensors[0];
  const st = getStatusInfo(selected);
  const pred3h = getPredictedLevel(selected, 3);
  const pred6h = getPredictedLevel(selected, 6);
  const gawatList = state.sensors.filter(isRiverGawat).sort((a, b) => b.waterLevel - a.waterLevel);

  const opts = state.sensors
    .map((s) => `<option value="${s.id}" ${s.id === state.selectedSensorId ? 'selected' : ''}>${s.river} - ${s.label}</option>`)
    .join('');
  if (document.getElementById('adminSimSensorSelect')) document.getElementById('adminSimSensorSelect').innerHTML = opts;
  if (document.getElementById('cutawayChannelSelect')) document.getElementById('cutawayChannelSelect').innerHTML = opts;

  if (document.getElementById('ovActiveSummary')) {
    document.getElementById('ovActiveSummary').textContent = `${state.sensors.length} Sungai (${gawatList.length} Gawat)`;
  }

  const worst = state.sensors.reduce((a, b) => (b.waterLevel > a.waterLevel ? b : a), state.sensors[0]);
  const worstSt = getStatusInfo(worst);
  const worstPred3 = getPredictedLevel(worst, 3);
  if (document.getElementById('ovWorstStatusBadge')) {
    document.getElementById('ovWorstStatusBadge').innerHTML = renderBadge(worstSt.key, worstSt.label);
  }
  if (document.getElementById('adminFloodDot')) {
    document.getElementById('adminFloodDot').classList.toggle('d-none', worstSt.key === 'normal');
  }

  if (document.getElementById('ovForecastCardTitle')) {
    document.getElementById('ovForecastCardTitle').textContent = worstSt.key === 'normal' ? 'Aman' : `${gawatList.length} Gawat`;
  }
  if (document.getElementById('ovForecastCardDesc')) {
    document.getElementById('ovForecastCardDesc').textContent = `${worst.river} · ${worst.waterLevel} cm (+3j: ${worstPred3} cm)`;
  }

  if (document.getElementById('overviewMapQuickPills')) {
    document.getElementById('overviewMapQuickPills').innerHTML = `<button type="button" class="btn-alv-ghost btn-sm py-1 px-2" style="font-size: 0.72rem;" onclick="switchAdminTab('map3d')">
      <span class="badge-dot" style="background:${st.color};"></span> ${selected.river} · ${selected.waterLevel} cm
    </button>`;
  }

  if (document.getElementById('ovSensorStatusList')) {
    const sortedAdminSensors = [...state.sensors].sort((a, b) => b.waterLevel - a.waterLevel).slice(0, 3);
    document.getElementById('ovSensorStatusList').innerHTML = sortedAdminSensors
      .map((s) => {
        const ist = getStatusInfo(s);
        const p3 = getPredictedLevel(s, 3);
        const gawat = isRiverGawat(s);
        const shortPos = s.label.replace(/^Pos\s+/i, '').trim();
        const title = s.river.toLowerCase().includes(shortPos.toLowerCase()) ? s.river : `${s.river} (${shortPos})`;
        return `<div class="clean-activity-row py-2" style="${gawat ? 'border-left: 3px solid ' + ist.color + '; background: #FFFDF7;' : ''}" onclick="selectGlobalSensor('${s.id}')">
        <div class="d-flex align-items-center gap-3 min-w-0">
          <div class="row-circle-icon" style="width: 36px; height: 36px;"><i data-lucide="waves" style="width:16px;height:16px;"></i></div>
          <div class="min-w-0">
            <div class="fw-bold small text-truncate">${title}</div>
            <div class="text-muted" style="font-size: 0.73rem;">+3j: <strong>${p3} cm</strong></div>
          </div>
        </div>
        <div class="d-flex align-items-center gap-2 flex-shrink-0">
          ${renderBadge(ist.key, ist.label)}
          <span class="mono fw-bold small">${s.waterLevel} cm</span>
          ${ist.key === 'siaga' || ist.key === 'bahaya' ? `<button class="btn-alv-damkar btn-sm py-1 px-2" style="font-size:0.7rem;" onclick="event.stopPropagation(); openDamkarModal('${s.river} - ${s.label}', 'TMA ${s.waterLevel} cm')">112</button>` : ''}
        </div>
      </div>`;
      })
      .join('');
  }

  if (document.getElementById('ovSelectedChartName')) {
    document.getElementById('ovSelectedChartName').textContent = `${selected.river} - ${selected.waterLevel} cm`;
  }
  if (overviewTrendChart) {
    overviewTrendChart.data.datasets[0].data = [...selected.history];
    overviewTrendChart.update('none');
  }

  const shortPos = selected.label.replace(/^Pos\s+/i, '').trim();
  const drawerTitle = selected.river.toLowerCase().includes(shortPos.toLowerCase())
    ? selected.river
    : `${selected.river} (${shortPos})`;

  if (document.getElementById('fmDrawerCode')) document.getElementById('fmDrawerCode').textContent = selected.id;
  if (document.getElementById('fmDrawerName')) document.getElementById('fmDrawerName').textContent = drawerTitle;
  if (document.getElementById('fmDrawerLoc')) document.getElementById('fmDrawerLoc').textContent = selected.location;
  if (document.getElementById('fmDrawerDensity')) document.getElementById('fmDrawerDensity').textContent = selected.density;
  if (document.getElementById('fmDrawerLevel')) document.getElementById('fmDrawerLevel').textContent = `${selected.waterLevel} cm`;
  if (document.getElementById('fmDrawerForecast')) document.getElementById('fmDrawerForecast').textContent = `+3j: ${pred3h} cm · +6j: ${pred6h} cm`;
  if (document.getElementById('fmDrawerStatus')) document.getElementById('fmDrawerStatus').innerHTML = renderBadge(st.key, st.label);
  if (document.getElementById('fmDrawerFloodHistory')) document.getElementById('fmDrawerFloodHistory').textContent = selected.floodZoneInfo;

  if (document.getElementById('floodChartSensorSubtitle')) {
    document.getElementById('floodChartSensorSubtitle').textContent =
      `${selected.river} - ${liveWeatherSurabaya.rainMm} mm/j (${liveWeatherSurabaya.weatherText})`;
  }

  const pastArr = selected.history || [];
  const valMinus3h = pastArr.length >= 4 ? pastArr[pastArr.length - 4] : selected.waterLevel;
  const valMinus1h = pastArr.length >= 1 ? pastArr[pastArr.length - 1] : selected.waterLevel;

  if (document.getElementById('floodHist3hVal')) document.getElementById('floodHist3hVal').textContent = `${valMinus3h} cm`;
  if (document.getElementById('floodHist1hVal')) document.getElementById('floodHist1hVal').textContent = `${valMinus1h} cm`;
  if (document.getElementById('floodNowVal')) document.getElementById('floodNowVal').textContent = `${selected.waterLevel} cm`;
  if (document.getElementById('floodPred3hVal')) document.getElementById('floodPred3hVal').textContent = `${pred3h} cm`;
  if (document.getElementById('floodPred6hVal')) document.getElementById('floodPred6hVal').textContent = `${pred6h} cm`;
  if (document.getElementById('floodGaugeText')) document.getElementById('floodGaugeText').textContent = `${selected.waterLevel}cm`;

  const fillEl = document.getElementById('floodGaugeFill');
  if (fillEl) {
    fillEl.style.height = `${Math.min(100, (selected.waterLevel / 280) * 100)}%`;
    fillEl.style.backgroundColor = st.color;
  }

  if (document.getElementById('adminSimSlider')) document.getElementById('adminSimSlider').value = selected.waterLevel;
  if (document.getElementById('adminSimSliderLabel')) document.getElementById('adminSimSliderLabel').textContent = `${selected.waterLevel} cm`;

  const fBanner = document.getElementById('floodStatusBanner');
  if (fBanner) fBanner.style.borderLeftColor = st.color;
  if (document.getElementById('floodBannerPill')) document.getElementById('floodBannerPill').innerHTML = renderBadge(st.key, st.label.toUpperCase());
  if (document.getElementById('floodBannerHeadline')) document.getElementById('floodBannerHeadline').textContent = `Prediksi: ${pred6h} cm (+6j)`;

  if (floodHydroChart) {
    const past = selected.history.slice(-6);
    const future = [1, 2, 3, 4, 5, 6].map((h) => getPredictedLevel(selected, h));
    const combined = [...past, selected.waterLevel, ...future];
    floodHydroChart.data.datasets[0].data = combined;
    floodHydroChart.data.datasets[0].backgroundColor = combined.map((_, idx) =>
      idx === 6 ? st.color : idx > 6 ? '#F6D465' : '#DFF1F6'
    );
    floodHydroChart.update('none');
  }

  if (document.getElementById('cutawaySpecTitle')) document.getElementById('cutawaySpecTitle').textContent = `${selected.river} - ${selected.label}`;
  if (document.getElementById('cutawayElevReadout')) document.getElementById('cutawayElevReadout').textContent = `${selected.waterLevel} cm`;
  if (document.getElementById('specSegCode')) document.getElementById('specSegCode').textContent = selected.id;
  if (document.getElementById('specSegType')) document.getElementById('specSegType').textContent = selected.river;
  if (document.getElementById('specSegDim')) document.getElementById('specSegDim').textContent = selected.dim;
  if (document.getElementById('specSegSediment')) document.getElementById('specSegSediment').textContent = selected.density;
  if (document.getElementById('specThreshWaspada')) document.getElementById('specThreshWaspada').textContent = `${state.thresholds.waspada} cm`;
  if (document.getElementById('specThreshSiaga')) document.getElementById('specThreshSiaga').textContent = `${state.thresholds.siaga} cm`;
  if (document.getElementById('specThreshBahaya')) document.getElementById('specThreshBahaya').textContent = `${state.thresholds.bahaya} cm`;

  if (document.getElementById('adminReportCountBadge')) {
    document.getElementById('adminReportCountBadge').textContent = state.reports.filter((r) => r.status !== 'Selesai').length;
  }
  renderActivityLinkedList();
  syncIotHardwareView();
  renderDataStructuresTab();
  updateAll3DViewers();
  refreshIcons();
}

export function setOverviewMapMode(mode) {
  const v = viewers.adminOverview;
  if (!v) return;
  document.getElementById('ovBtn3D').classList.toggle('active', mode === '3d');
  document.getElementById('ovBtn2D').classList.toggle('active', mode === '2d');
  if (typeof v.setViewMode === 'function') {
    v.setViewMode(mode);
    return;
  }
  v.camera.position.set(0, mode === '2d' ? 24 : 16.5, mode === '2d' ? 0.01 : 17.5);
  v.controls.update();
}

export function setFullMapMode(mode) {
  const v = viewers.adminFull;
  if (!v) return;
  document.getElementById('fullMapBtn3D').classList.toggle('active', mode === '3d');
  document.getElementById('fullMapBtn2D').classList.toggle('active', mode === '2d');
  if (typeof v.setViewMode === 'function') {
    v.setViewMode(mode);
    return;
  }
  v.camera.position.set(0, mode === '2d' ? 25 : 16.5, mode === '2d' ? 0.01 : 17.5);
  v.controls.update();
}

export function toggleFloodProneLayer() {
  uiFlags.showFloodZonesOnMap = !uiFlags.showFloodZonesOnMap;
  document.getElementById('btnToggleFloodZones').classList.toggle('active', uiFlags.showFloodZonesOnMap);
  updateAll3DViewers();
}

export function filterFullMapMarkers(filter) {
  const v = viewers.adminFull;
  if (!v) return;
  state.sensors.forEach((s) => {
    const mesh = v.beaconMeshes[s.id];
    if (!mesh) return;
    const st = getStatusInfo(s);
    if (filter === 'all') mesh.visible = true;
    else if (filter === 'normal') mesh.visible = st.key === 'normal';
    else if (filter === 'crowded') mesh.visible = s.isCrowded;
    else mesh.visible = ['waspada', 'siaga', 'bahaya'].includes(st.key);
  });
}

export function controlFullMap(act) {
  const v = viewers.adminFull;
  if (!v) return;
  if (act === 'zoomIn') v.camera.position.multiplyScalar(0.86);
  else if (act === 'zoomOut') v.camera.position.multiplyScalar(1.15);
  else if (act === 'rotate') v.camera.position.applyAxisAngle(new window.THREE.Vector3(0, 1, 0), 0.35);
  else if (act === 'reset') setFullMapMode('3d');
  v.controls.update();
}

export function setWaterLevelManual(val) {
  const s = state.sensors.find((x) => x.id === state.selectedSensorId);
  if (!s) return;
  const prevSt = getStatusInfo(s);
  const num = Math.max(60, Math.min(280, Math.round(Number(val))));
  s.rate = Number(((num - s.waterLevel) * 0.6).toFixed(1));
  s.waterLevel = num;
  s.history.push(num);
  if (s.history.length > 14) s.history.shift();
  const newSt = getStatusInfo(s);

  if ((newSt.key === 'siaga' || newSt.key === 'bahaya') && prevSt.key !== newSt.key) {
    notifyToast(`${newSt.label.toUpperCase()} - ${s.river}`, `${num} cm`, true);
  }
  syncAdminViews();
}

export function startFloodSimulation() {
  if (floodSimTimer) return;
  document.getElementById('btnAdminSimStart').disabled = true;
  document.getElementById('btnAdminSimStop').disabled = false;

  floodSimTimer = setInterval(() => {
    const s = state.sensors.find((x) => x.id === state.selectedSensorId);
    if (!s) return;
    const step = parseFloat(document.getElementById('adminSimSpeed').value);
    const dir = document.getElementById('adminSimScenario').value === 'drain' ? -1 : 1;
    const next = Math.max(65, Math.min(276, s.waterLevel + step * dir));
    setWaterLevelManual(next);
    if (next >= 275 || next <= 66) stopFloodSimulation();
  }, 1300);
}

export function stopFloodSimulation() {
  if (floodSimTimer) {
    clearInterval(floodSimTimer);
    floodSimTimer = null;
  }
  if (document.getElementById('btnAdminSimStart')) document.getElementById('btnAdminSimStart').disabled = false;
  if (document.getElementById('btnAdminSimStop')) document.getElementById('btnAdminSimStop').disabled = true;
}

export function resetSensorsNormal() {
  stopFloodSimulation();
  const base = [145, 162, 150, 148, 145, 152, 146, 158, 152, 148, 141, 144, 160, 150, 154];
  state.sensors.forEach((s, i) => {
    s.waterLevel = base[i] || 145;
    s.rate = 1.0;
    s.history = Array(14).fill(s.waterLevel);
  });
  fetchLiveSurabayaWeather();
  syncAdminViews();
  notifyToast('Normal', '15 sungai direset.');
}

export function toggleCutawayConcreteCover() {
  const v = viewers.cutaway;
  if (!v) return;
  v.coverOpen = !v.coverOpen;
  document.getElementById('btnCutawayCoverToggle').textContent = v.coverOpen ? 'Tutup Pintu' : 'Buka Pintu';
}

export function stepCutawayWater(delta) {
  const s = state.sensors.find((x) => x.id === state.selectedSensorId);
  if (s) setWaterLevelManual(s.waterLevel + delta);
}

export function renderAdminSensorTable() {
  const filter = document.getElementById('sensorTableFilter')?.value || 'all';
  document.getElementById('cfgWaspada').value = state.thresholds.waspada;
  document.getElementById('cfgSiaga').value = state.thresholds.siaga;
  document.getElementById('cfgBahaya').value = state.thresholds.bahaya;

  const sorted = [...state.sensors].sort((a, b) => b.waterLevel - a.waterLevel);
  const filtered = sorted.filter((s) => {
    if (filter === 'gawat') return isRiverGawat(s);
    if (filter === 'normal') return !isRiverGawat(s);
    return true;
  });

  document.getElementById('adminSensorTableBody').innerHTML = filtered
    .map((s) => {
      const st = getStatusInfo(s);
      const p3 = getPredictedLevel(s, 3);
      const shortPos = s.label.replace(/^Pos\s+/i, '').trim();
      const title = s.river.toLowerCase().includes(shortPos.toLowerCase()) ? s.river : `${s.river} (${shortPos})`;
      return `<tr>
      <td class="px-2 py-2">
        <div class="fw-bold small">${title}</div>
        <div class="text-muted" style="font-size: 0.74rem;">${s.location}</div>
      </td>
      <td class="px-2 py-2 text-nowrap">
        <div class="fw-bold small">${s.waterLevel} cm</div>
        <div class="text-muted" style="font-size: 0.72rem;">+3j: ${p3} cm</div>
      </td>
      <td class="px-2 py-2 text-nowrap">${renderBadge(st.key, st.label)}</td>
      <td class="px-2 py-2 text-end text-nowrap">
        <button class="btn-alv-damkar btn-sm py-1 px-3" style="font-size: 0.74rem;"
          onclick="openDamkarModal('${s.river} - ${s.label}', 'TMA ${s.waterLevel} cm')">
          112
        </button>
      </td>
    </tr>`;
    })
    .join('');

  const treeEl = document.getElementById('regionTreeView');
  const treeCountEl = document.getElementById('regionTreeCount');
  if (treeCountEl) treeCountEl.textContent = `${state.sensors.length}`;
  if (treeEl) {
    treeEl.innerHTML = `<div class="d-flex flex-wrap gap-2 mt-2">${state.sensors
      .map((s) => {
        const st = getStatusInfo(s);
        return `<button type="button" class="btn-alv-ghost btn-sm py-1 px-2" style="font-size: 0.76rem;" onclick="selectGlobalSensor('${s.id}'); switchAdminTab('map3d');">
        <span class="badge-dot me-1" style="background:${st.color};"></span>${s.label}
      </button>`;
      })
      .join('')}</div>`;
  }
}

export function applyThresholdSettings() {
  const w = Number(document.getElementById('cfgWaspada').value);
  const sg = Number(document.getElementById('cfgSiaga').value);
  const bh = Number(document.getElementById('cfgBahaya').value);
  if (w >= sg || sg >= bh) {
    notifyToast('Tidak Valid', 'Waspada < Siaga < Bahaya.');
    return;
  }
  state.thresholds = { waspada: w, siaga: sg, bahaya: bh };
  syncAdminViews();
  renderAdminSensorTable();
  notifyToast('Tersimpan', `${w} / ${sg} / ${bh} cm`);
}

export function renderReportQueueAndUndo() {
  const waiting = state.reports.filter((r) => r.status === 'Baru');
  const qCountEl = document.getElementById('reportQueueCount');
  const qListEl = document.getElementById('reportQueueList');
  if (qCountEl) qCountEl.textContent = `${waiting.length}`;
  if (qListEl) {
    qListEl.innerHTML =
      waiting.length === 0
        ? `<span class="text-muted">Kosong.</span>`
        : waiting.map((r) => `<div class="mb-1"><span class="mono fw-bold">${r.id}</span> - ${r.location} (${r.category})</div>`).join('');
  }

  const undoEl = document.getElementById('undoStackList');
  if (undoEl) {
    undoEl.innerHTML =
      reportUndoStack.length === 0
        ? `<span class="text-muted">Kosong.</span>`
        : `<span class="text-muted"><strong class="mono">${reportUndoStack[reportUndoStack.length - 1].id}</strong> (${reportUndoStack[reportUndoStack.length - 1].prevStatus})</span>`;
  }
}

export function processNextFloodReport() {
  const waiting = state.reports.filter((r) => r.status === 'Baru');
  if (waiting.length === 0) return;
  changeAdminReportStatus(waiting[waiting.length - 1].id, 'Dalam Penanganan');
}

export function processPriorityFloodReport() {
  const waiting = state.reports.filter((r) => r.status === 'Baru');
  if (waiting.length === 0) return;
  const prio = waiting.find((r) => r.isCrowded) || waiting[0];
  changeAdminReportStatus(prio.id, 'Dalam Penanganan');
}

export function undoLastReportStatus() {
  if (reportUndoStack.length === 0) return;
  const last = reportUndoStack.pop();
  const r = state.reports.find((x) => x.id === last.id);
  if (r) {
    r.status = last.prevStatus;
    logActivity('Undo', `${r.id}`);
    emit('reports:changed');
  }
}

export function renderAdminReportsTable() {
  const tbody = document.getElementById('adminReportsTableBody');
  if (!tbody) return;

  renderReportQueueAndUndo();
  const f = document.getElementById('adminReportFilter')?.value || 'all';
  tbody.innerHTML = state.reports
    .filter((r) => f === 'all' || r.status === f)
    .map(
      (r) => `<tr>
      <td class="mono fw-bold small">${r.id}</td>
      <td><div class="fw-semibold small">${r.location}</div><div class="small text-muted">${r.density} - ${r.time}</div></td>
      <td><div class="fw-semibold small">${r.category}</div><div class="small text-muted">${r.desc}</div></td>
      <td>${renderBadge(r.status === 'Selesai' ? 'normal' : r.status === 'Damkar Meluncur' ? 'bahaya' : 'waspada', r.status)}</td>
      <td>
        <div class="d-flex flex-wrap gap-1">
          ${r.status !== 'Selesai' ? `<button type="button" class="btn-alv-damkar btn-sm py-1 px-2.5" onclick="openDamkarModal('${r.location}', '${r.category}')">112</button>` : ''}
          ${r.status !== 'Selesai' ? `<button type="button" class="btn-alv-primary btn-sm py-1 px-2.5" onclick="changeAdminReportStatus('${r.id}', 'Selesai')">Selesai</button>` : `<span class="small text-muted">Selesai</span>`}
        </div>
      </td>
    </tr>`
    )
    .join('');

  const logEl = document.getElementById('adminDamkarDispatchLogList');
  if (logEl) {
    logEl.innerHTML = state.damkarDispatches
      .map((d) => {
        const isDone = d.status === 'Selesai';
        return `
      <div class="clean-activity-row border px-3">
        <div class="d-flex align-items-center gap-3">
          <div class="row-circle-icon" style="background:${isDone ? 'var(--soft-mint)' : '#FDE5E5'};color:${isDone ? 'var(--status-normal)' : '#D94343'};"><i data-lucide="${isDone ? 'check-circle-2' : 'siren'}" style="width:18px;height:18px;"></i></div>
          <div>
            <div class="fw-bold small"><span class="mono">${d.id}</span> - ${d.location}</div>
            <div class="text-muted" style="font-size: 0.76rem;">${d.reporter} (${d.phone}) - ${d.unit}</div>
          </div>
        </div>
        <div class="text-end d-flex flex-column align-items-end gap-1.5">
          ${renderBadge(isDone ? 'normal' : 'bahaya', d.status)}
          ${!isDone ? `<button type="button" class="btn-alv-primary btn-sm py-0.5 px-2.5" style="font-size:0.74rem;" onclick="completeDamkarDispatch('${d.id}')">Selesai</button>` : ''}
        </div>
      </div>
    `;
      })
      .join('');
  }
  refreshIcons();
}

export function changeAdminReportStatus(id, status) {
  const r = state.reports.find((x) => x.id === id);
  if (r) {
    reportUndoStack.push({ id: r.id, prevStatus: r.status });
    r.status = status;
    if (status === 'Selesai' && r.dispatchId) {
      const disp = state.damkarDispatches.find((d) => d.id === r.dispatchId);
      if (disp) disp.status = 'Selesai';
    }
    logActivity('Status', `${id} -> ${status}`);
  }
  emit('reports:changed');
}

export function assignNewOfficerTask(e) {
  e.preventDefault();
  const title = document.getElementById('newTaskTitle').value.trim();
  const loc = document.getElementById('newTaskLoc').value.trim();
  state.officerTasks.unshift({
    id: 'TGS-' + Math.floor(10 + Math.random() * 89),
    title,
    location: loc,
    priority: document.getElementById('newTaskPriority').value,
    status: 'Menunggu',
    desc: loc
  });
  logActivity('Tugas', `${title} - ${loc}`);
  e.target.reset();
  persistState();
  document.getElementById('officerTaskCountDisplay').textContent = `${state.officerTasks.length}`;
  notifyToast('Terkirim', title);
}

export function resetAllDemoStorage() {
  resetStateToInitial();
  fetchLiveSurabayaWeather();
  syncAdminViews();
  notifyToast('Reset', 'Data awal.');
}

on('sensor:selected', (sensorId) => {
  const sel1 = document.getElementById('adminSimSensorSelect');
  const sel2 = document.getElementById('cutawayChannelSelect');
  if (sel1) sel1.value = sensorId;
  if (sel2) sel2.value = sensorId;

  const drawer = document.getElementById('fullMapDetailDrawer');
  if (drawer) drawer.classList.remove('d-none');

  syncAdminViews();
});

on('reports:changed', () => {
  syncAdminViews();
  renderAdminReportsTable();
});

on('weather:updated', () => {
  syncAdminViews();
});

on('storage:synced', (session) => {
  if (session?.role !== 'admin') return;
  syncAdminViews();
  renderAdminReportsTable();
  renderAdminSensorTable();
});