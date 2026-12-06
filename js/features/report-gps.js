/**
 * GPS location auto-fill for Warga flood reporting (Lapor Banjir).
 */

import { haversineDistanceKm, SENSOR_GEO_COORDS } from '../config/surabaya-map-data.js';
import { state } from '../core/state.js';
import { notifyToast } from '../core/ui.js';

function findNearestSurabayaArea(lat, lng) {
  let closest = null;
  let minKm = Infinity;

  state.sensors.forEach((sensor) => {
    const geo = SENSOR_GEO_COORDS[sensor.id];
    if (!geo) return;
    const km = haversineDistanceKm(lat, lng, geo.lat, geo.lng);
    if (km < minKm) {
      minKm = km;
      closest = sensor;
    }
  });

  return { sensor: closest, distanceKm: minKm };
}

export function resetReportGpsStatus() {
  const statusEl = document.getElementById('wRepGpsStatus');
  if (statusEl) {
    statusEl.textContent = 'Lokasi otomatis terisi saat GPS aktif.';
    statusEl.className = 'form-text text-muted';
  }
}

export function detectReportLocationByGps(silent = false) {
  const inputEl = document.getElementById('wRepLocation');
  const statusEl = document.getElementById('wRepGpsStatus');
  if (!inputEl) return;

  if (!navigator.geolocation) {
    if (statusEl) {
      statusEl.textContent = 'Browser tidak mendukung GPS. Silakan pilih lokasi manual.';
      statusEl.className = 'form-text text-warning';
    }
    if (!silent) notifyToast('GPS Tidak Tersedia', 'Silakan pilih lokasi dari daftar.');
    return;
  }

  if (statusEl) {
    statusEl.textContent = 'Mengambil titik GPS...';
    statusEl.className = 'form-text text-muted';
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = Number(pos.coords.latitude.toFixed(5));
      const lng = Number(pos.coords.longitude.toFixed(5));
      const { sensor, distanceKm } = findNearestSurabayaArea(lat, lng);

      const formattedLocation =
        sensor && distanceKm <= 25
          ? `${sensor.location} (GPS: ${lat}, ${lng})`
          : `Lokasi GPS (${lat}, ${lng})`;

      inputEl.value = formattedLocation;
      if (statusEl) {
        statusEl.textContent = `Lokasi GPS terdeteksi (${lat}, ${lng}).`;
        statusEl.className = 'form-text text-success fw-semibold';
      }
      if (!silent) {
        notifyToast('Lokasi GPS Siap', formattedLocation);
      }
    },
    () => {
      if (statusEl) {
        statusEl.textContent = 'Izin GPS belum aktif. Klik Gunakan GPS atau pilih dari daftar.';
        statusEl.className = 'form-text text-muted';
      }
      if (!silent) {
        notifyToast('Izin GPS Ditolak', 'Aktifkan izin lokasi browser atau pilih lokasi dari daftar.');
      }
    },
    { enableHighAccuracy: true, timeout: 7000 }
  );
}
