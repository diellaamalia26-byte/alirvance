/**
 * Warga role workspace: home dashboard, river map, guided flood reporting wizard, and history.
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
import { notifyToast, refreshIcons, renderBadge, toggleRoleSidebar } from '../core/ui.js';
import {
  createSurabayaThreeScene,
  resizeViewer,
  updateAll3DViewers,
  viewers
} from '../features/three-scenes.js';
import { detectReportLocationByGps, resetReportGpsStatus } from '../features/report-gps.js';

let wargaShowAllRivers = false;
let wargaTempPhoto = '';

export function setWargaShowAllRivers(showAll) {
  wargaShowAllRivers = !!showAll;
  renderWargaHome();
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
  }
  [1, 2, 3].forEach((n) => {
    document.getElementById(`wargaReportStep${n}`).classList.toggle('d-none-view', n !== step);
    document.getElementById(`wStepPill${n}`).classList.toggle('active', n <= step);
  });
  refreshIcons();
}

export function handleWargaPhotoPreview(e) {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = (ev) => {
    wargaTempPhoto = ev.target.result;
    document.getElementById('wRepPhotoImg').src = wargaTempPhoto;
    document.getElementById('wRepPhotoBox').classList.remove('d-none');
  };
  r.readAsDataURL(f);
}

export function submitWargaReport(e) {
  e.preventDefault();
  const desc = document.getElementById('wRepDesc').value.trim();
  if (!desc) {
    notifyToast('Kosong', 'Isi keterangan banjir.');
    return;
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
    photo: wargaTempPhoto
  });
  logActivity('Lapor', `${repId} - ${loc}`);
  persistState();
  emit('reports:changed');

  document.getElementById('btnStep3CallDamkar').classList.toggle('d-none', !isCrowded);
  document.getElementById('wargaStep3Subtext').textContent = `${loc} - ${density}`;

  goToWargaStep(3);
  notifyToast('Terkirim', `Laporan ${repId} tersimpan.`);
}

export function resetWargaReportWizard() {
  document.getElementById('wargaGuidedReportForm').reset();
  document.getElementById('wRepPhotoBox').classList.add('d-none');
  wargaTempPhoto = '';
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

on('sensor:selected', () => renderWargaMapDetails());
on('reports:changed', () => renderWargaHistory());
on('weather:updated', () => {
  if (uiFlags.currentWargaTab === 'beranda') renderWargaHome();
  if (uiFlags.currentWargaTab === 'peta') renderWargaMapDetails();
});
on('storage:synced', (session) => {
  if (session?.role !== 'warga') return;
  if (uiFlags.currentWargaTab === 'beranda') renderWargaHome();
  else if (uiFlags.currentWargaTab === 'peta') renderWargaMapDetails();
  else if (uiFlags.currentWargaTab === 'riwayat') renderWargaHistory();
});
