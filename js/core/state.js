/**
 * Shared application state, localStorage persistence, and river telemetry calculations.
 */

import { DATA_KEY, INITIAL_DATA } from '../config/constants.js';
import { emit } from './events.js';

function cloneInitialData() {
  return JSON.parse(JSON.stringify(INITIAL_DATA));
}

export function loadState() {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    return raw ? { ...cloneInitialData(), ...JSON.parse(raw) } : cloneInitialData();
  } catch (e) {
    return cloneInitialData();
  }
}

export let state = loadState();

export const reportUndoStack = [];

export const uiFlags = {
  showFloodZonesOnMap: true,
  lastSubmittedReportLocation: 'Wonokromo / Jagir',
  currentWargaTab: 'beranda'
};

export function reloadStateFromStorage() {
  state = loadState();
  return state;
}

export function resetStateToInitial() {
  localStorage.removeItem(DATA_KEY);
  state = cloneInitialData();
  reportUndoStack.length = 0;
  return state;
}

export function persistState() {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(state));
  } catch (e) {
    // Ignore quota or storage restriction errors in prototype mode.
  }
}

export function logActivity(type, detail) {
  if (!Array.isArray(state.activities)) state.activities = [];
  state.activities.unshift({
    id: 'ACT-' + Math.floor(10 + Math.random() * 89),
    type,
    detail,
    time: 'Baru saja'
  });
  if (state.activities.length > 25) state.activities.pop();
}

export function getStatusInfo(sensor) {
  if (!sensor.online) return { key: 'offline', label: 'Offline', wargaLabel: 'Perawatan', color: '#87918D' };
  const t = state.thresholds;
  if (sensor.waterLevel >= t.bahaya) return { key: 'bahaya', label: 'Bahaya', wargaLabel: 'Bahaya', color: '#D94343' };
  if (sensor.waterLevel >= t.siaga) return { key: 'siaga', label: 'Siaga', wargaLabel: 'Siaga', color: '#EB843A' };
  if (sensor.waterLevel >= t.waspada) return { key: 'waspada', label: 'Waspada', wargaLabel: 'Waspada', color: '#E5AD36' };
  return { key: 'normal', label: 'Normal', wargaLabel: 'Normal', color: '#16A36A' };
}

export function isRiverGawat(sensor) {
  const st = getStatusInfo(sensor);
  return ['waspada', 'siaga', 'bahaya'].includes(st.key);
}

export function matchRiverSearch(sensor, rawQuery) {
  const q = (rawQuery || '').trim().toLowerCase();
  if (!q) return true;
  const st = getStatusInfo(sensor);
  if (['gawat', 'rawan', 'banjir', 'darurat', 'kritis'].includes(q)) {
    return isRiverGawat(sensor);
  }
  return (
    sensor.river.toLowerCase().includes(q) ||
    sensor.name.toLowerCase().includes(q) ||
    sensor.label.toLowerCase().includes(q) ||
    sensor.location.toLowerCase().includes(q) ||
    st.label.toLowerCase().includes(q) ||
    st.wargaLabel.toLowerCase().includes(q)
  );
}

export function getPredictedLevel(sensor, hoursAhead) {
  const ratePerHour = Math.max(-8, sensor.rate);
  return Math.max(60, Math.min(280, Math.round(sensor.waterLevel + ratePerHour * hoursAhead)));
}

export function selectGlobalSensor(sensorId) {
  state.selectedSensorId = sensorId;
  emit('sensor:selected', sensorId);
}
