/**
 * Petugas field officer workflow: pending task queue, location map, inspection form, and history.
 */

import { on } from '../core/events.js';
import { getStatusInfo, logActivity, persistState, state } from '../core/state.js';
import { notifyToast, refreshIcons, renderBadge, toggleRoleSidebar } from '../core/ui.js';
import { createSurabayaThreeScene, resizeViewer, viewers } from '../features/three-scenes.js';

let activeTaskIdForInspection = 'TGS-01';

export function switchPetugasTab(tab) {
  document.querySelectorAll('.petugas-pane').forEach((p) => p.classList.add('d-none-view'));
  document.getElementById(`petugas-tab-${tab}`).classList.remove('d-none-view');
  document
    .querySelectorAll('#petugasSidebar .rail-nav-btn')
    .forEach((b) => b.classList.toggle('active', b.dataset.ptab === tab));
  toggleRoleSidebar('petugasSidebar', false);

  if (tab === 'tugas') renderPetugasTasks();
  else if (tab === 'peta') {
    if (!viewers.petugasMap) {
      viewers.petugasMap = createSurabayaThreeScene('petugasMapViewport', { mode: 'riverMap' });
    }
    setTimeout(() => resizeViewer('petugasMap'), 50);
    renderPetugasMapInfo();
  } else if (tab === 'riwayat') {
    renderPetugasCompleted();
  }
  refreshIcons();
}

export function renderPetugasTasks() {
  const badge = document.getElementById('petugasPendingBadge');
  const queueEl = document.getElementById('petugasTaskQueueList');
  if (!badge || !queueEl) return;

  badge.textContent = `${state.officerTasks.length}`;
  queueEl.innerHTML =
    state.officerTasks.length === 0
      ? `<div class="surface-flat p-4 text-center text-muted">Kosong.</div>`
      : state.officerTasks
          .map(
            (t) => `
      <div class="surface-flat p-4" style="${t.dispatchId ? 'border-left: 4px solid #D94343;' : ''}">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
          <div>
            <span class="mono small fw-bold" style="color: ${t.dispatchId ? '#D94343' : 'var(--teal-primary)'};">${t.id}</span>
            <h5 class="fw-bold mb-0 mt-0.5">${t.title}</h5>
            <div class="small text-muted">${t.location}</div>
          </div>
          ${t.priority === 'Tinggi' ? renderBadge('bahaya', '112') : renderBadge('normal', 'Rutin')}
        </div>
        <p class="small text-muted mb-3">${t.desc}</p>
        <div class="d-flex flex-wrap gap-2">
          <button class="btn-alv-primary" onclick="startOfficerInspection('${t.id}')">
            Tangani
          </button>
          <button class="btn-alv-damkar btn-sm" onclick="openDamkarModal('${t.location}', 'Bantuan 112.')">
            112
          </button>
        </div>
      </div>
    `
          )
          .join('');
}

export function startOfficerInspection(taskId) {
  activeTaskIdForInspection = taskId;
  const task = state.officerTasks.find((t) => t.id === taskId) || state.officerTasks[0];
  if (task) {
    document.getElementById('activeInspectTaskTitle').textContent = task.title;
    document.getElementById('activeInspectTaskLoc').textContent = task.location;
  }
  switchPetugasTab('pemeriksaan');
}

export function previewOfficerPhoto(e, imgId) {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = (ev) => {
    const img = document.getElementById(imgId);
    img.src = ev.target.result;
    img.classList.remove('d-none');
  };
  r.readAsDataURL(f);
}

export function completePetugasInspection(e) {
  e.preventDefault();
  const idx = state.officerTasks.findIndex((t) => t.id === activeTaskIdForInspection);
  const task =
    idx >= 0
      ? state.officerTasks.splice(idx, 1)[0]
      : { id: 'TGS-INS', title: 'Penanganan', location: 'Surabaya' };

  state.completedInspections.unshift({
    id: task.id,
    title: task.title,
    location: task.location,
    trash: document.getElementById('inspTrashCondition').value,
    larvae: document.getElementById('inspLarvaeCondition').value,
    time: 'Baru saja',
    note: document.getElementById('inspNotes').value.trim() || 'Selesai.'
  });

  if (task.dispatchId) {
    const disp = state.damkarDispatches.find((d) => d.id === task.dispatchId);
    if (disp) disp.status = 'Selesai';
    state.reports.forEach((r) => {
      if (r.dispatchId === task.dispatchId) r.status = 'Selesai';
    });
  }

  logActivity('Selesai', `${task.title}`);
  e.target.reset();
  document.getElementById('inspBeforeImg').classList.add('d-none');
  document.getElementById('inspAfterImg').classList.add('d-none');
  persistState();

  notifyToast('Selesai', task.title);
  switchPetugasTab('riwayat');
}

export function renderPetugasCompleted() {
  const listEl = document.getElementById('petugasCompletedList');
  if (!listEl) return;
  listEl.innerHTML = state.completedInspections
    .map(
      (item) => `
    <div class="clean-activity-row border px-3">
      <div class="d-flex align-items-center gap-3">
        <div class="row-circle-icon"><i data-lucide="check" style="width:17px;height:17px;"></i></div>
        <div>
          <div class="fw-bold small">${item.title}</div>
          <div class="text-muted" style="font-size: 0.76rem;">${item.location} - ${item.trash} - ${item.larvae}</div>
        </div>
      </div>
      <div class="text-end">
        ${renderBadge('normal', 'Selesai')}
        <div class="text-muted mt-1" style="font-size: 0.72rem;">${item.time}</div>
      </div>
    </div>
  `
    )
    .join('');
  refreshIcons();
}

export function renderPetugasMapInfo() {
  const s = state.sensors.find((x) => x.id === state.selectedSensorId) || state.sensors[0];
  if (!s) return;
  const st = getStatusInfo(s);
  const shortPos = s.label.replace(/^Pos\s+/i, '').trim();
  const title = s.river.toLowerCase().includes(shortPos.toLowerCase()) ? s.river : `${s.river} (${shortPos})`;

  const nameEl = document.getElementById('petugasMapRiverName');
  const locEl = document.getElementById('petugasMapRiverLoc');
  const zoneEl = document.getElementById('petugasMapRiverZone');
  const tmaEl = document.getElementById('petugasMapRiverTma');
  const statusEl = document.getElementById('petugasMapRiverStatus');

  if (nameEl) nameEl.textContent = title;
  if (locEl) locEl.textContent = `${s.location} • ${s.density}`;
  if (zoneEl) zoneEl.textContent = s.floodZoneInfo;
  if (tmaEl) tmaEl.textContent = `${s.waterLevel} cm`;
  if (statusEl) statusEl.innerHTML = renderBadge(st.key, st.label);
}

on('sensor:selected', () => {
  renderPetugasMapInfo();
});

on('reports:changed', () => {
  renderPetugasTasks();
  renderPetugasCompleted();
});

on('storage:synced', (session) => {
  if (session?.role !== 'petugas') return;
  renderPetugasTasks();
  renderPetugasCompleted();
  renderPetugasMapInfo();
});
