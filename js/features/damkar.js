/**
 * Emergency Damkar 112 dispatch modal and dispatch completion workflow.
 */

import { emit } from '../core/events.js';
import { getActiveSession } from '../core/session.js';
import {
  getStatusInfo,
  logActivity,
  persistState,
  reportUndoStack,
  state,
  uiFlags
} from '../core/state.js';
import { notifyToast, refreshIcons } from '../core/ui.js';

export function openDamkarModal(locationName, reasonText) {
  document.getElementById('damkarTargetLocation').textContent = locationName;
  document.getElementById('damkarTargetReason').textContent = reasonText;

  const session = getActiveSession();
  const nameInput = document.getElementById('damkarReporterNameInput');
  const phoneInput = document.getElementById('damkarReporterPhoneInput');
  const notesInput = document.getElementById('damkarNotesInput');

  if (nameInput) nameInput.value = session ? session.name : '';
  if (phoneInput) phoneInput.value = '';
  if (notesInput) notesInput.value = '';

  const modalEl = document.getElementById('damkarDispatchModal');
  const modal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
  refreshIcons();
}

export function triggerDamkarForSelectedStation() {
  const s = state.sensors.find((x) => x.id === state.selectedSensorId) || state.sensors[0];
  const st = getStatusInfo(s);
  openDamkarModal(`${s.river} - ${s.label}`, `TMA ${s.waterLevel} cm (${st.label}) - ${s.location}`);
}

export function openDamkarFromLastReport() {
  openDamkarModal(uiFlags.lastSubmittedReportLocation, 'Laporan genangan area ramai.');
}

export function confirmDamkarDispatch(e) {
  e.preventDefault();
  const reporter = document.getElementById('damkarReporterNameInput')?.value.trim() || 'Warga';
  const phone = document.getElementById('damkarReporterPhoneInput')?.value.trim() || '-';
  const loc = document.getElementById('damkarTargetLocation').textContent;
  const rayon = document.getElementById('damkarRayonSelect').value;
  const unit = document.getElementById('damkarUnitType').value;
  const notes = document.getElementById('damkarNotesInput')?.value.trim() || '';

  const dispatchId = 'DMK-112-' + Math.floor(10 + Math.random() * 89);

  state.damkarDispatches.unshift({
    id: dispatchId,
    reporter,
    phone,
    location: loc,
    rayon,
    unit,
    notes,
    status: 'Unit Meluncur',
    time: 'Baru saja'
  });

  state.officerTasks.unshift({
    id: 'TGS-' + dispatchId,
    dispatchId,
    title: `[112] ${unit} - ${loc}`,
    location: loc,
    priority: 'Tinggi',
    status: 'Menunggu',
    desc: `${reporter} (${phone}) - ${rayon} - ${notes}`
  });

  const matchingReport = state.reports.find(
    (r) =>
      r.status !== 'Selesai' &&
      (loc.toLowerCase().includes(r.location.toLowerCase()) ||
        r.location.toLowerCase().includes(loc.toLowerCase()))
  );

  if (matchingReport) {
    reportUndoStack.push({ id: matchingReport.id, prevStatus: matchingReport.status });
    matchingReport.status = 'Damkar Meluncur';
    matchingReport.dispatchId = dispatchId;
  } else {
    state.reports.unshift({
      id: 'BJR-' + Math.floor(310 + Math.random() * 650),
      dispatchId,
      reporter: `${reporter} (${phone})`,
      location: loc,
      density: '112',
      isCrowded: true,
      category: unit,
      desc: notes,
      status: 'Damkar Meluncur',
      time: 'Baru saja',
      photo: ''
    });
  }

  logActivity('112', `${dispatchId} - ${loc}`);
  persistState();

  const modalEl = document.getElementById('damkarDispatchModal');
  const modalInstance = window.bootstrap.Modal.getInstance(modalEl);
  if (modalInstance) modalInstance.hide();
  document.body.classList.remove('modal-open');
  document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove());

  emit('reports:changed');
  notifyToast('112 Terkirim', `${dispatchId} diteruskan ke Petugas.`, true);
}

export function completeDamkarDispatch(dispatchId) {
  const disp = state.damkarDispatches.find((d) => d.id === dispatchId);
  if (!disp) return;
  disp.status = 'Selesai';

  state.reports.forEach((r) => {
    if (r.dispatchId === dispatchId || (r.status === 'Damkar Meluncur' && r.location === disp.location)) {
      reportUndoStack.push({ id: r.id, prevStatus: r.status });
      r.status = 'Selesai';
    }
  });

  const taskIdx = state.officerTasks.findIndex((t) => t.dispatchId === dispatchId);
  if (taskIdx >= 0) {
    const doneTask = state.officerTasks.splice(taskIdx, 1)[0];
    state.completedInspections.unshift({
      id: doneTask.id,
      title: doneTask.title,
      location: doneTask.location,
      trash: '112 Selesai',
      larvae: 'Selesai',
      time: 'Baru saja',
      note: 'Selesai.'
    });
  }

  logActivity('Selesai 112', `${dispatchId}`);
  persistState();
  emit('reports:changed');
  notifyToast('Selesai', `${dispatchId} selesai.`);
}
