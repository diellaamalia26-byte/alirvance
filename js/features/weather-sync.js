/**
 * Live WIB clock, Open-Meteo Surabaya weather polling, and cross-tab localStorage sync.
 */

import { DATA_KEY } from '../config/constants.js';
import { emit } from '../core/events.js';
import { getActiveSession } from '../core/session.js';
import { reloadStateFromStorage, state } from '../core/state.js';

export const liveWeatherSurabaya = {
  temp: 30,
  rainMm: 0,
  weatherText: 'Berawan',
  hourlyRain6h: [0, 0, 0, 0, 0, 0],
  lastUpdated: '-'
};

export function decodeWeatherCodeId(code) {
  if (code === 0) return 'Cerah';
  if ([1, 2, 3].includes(code)) return 'Berawan';
  if ([45, 48].includes(code)) return 'Berkabut';
  if ([51, 53, 55, 61, 80].includes(code)) return 'Hujan Ringan';
  if ([63, 81].includes(code)) return 'Hujan Sedang';
  if ([65, 82, 95, 96, 99].includes(code)) return 'Hujan Lebat';
  return 'Berawan';
}

export function updateLiveWibClock() {
  const nowStr =
    new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(new Date()) + ' WIB';

  const wEl = document.getElementById('liveWibClockWarga');
  const aEl = document.getElementById('liveWibClockAdmin');
  if (wEl) wEl.textContent = nowStr;
  if (aEl) aEl.textContent = nowStr;
}

export async function fetchLiveSurabayaWeather() {
  try {
    const url =
      'https://api.open-meteo.com/v1/forecast?latitude=-7.2575&longitude=112.7521&current=temperature_2m,precipitation,rain,weather_code&hourly=precipitation&timezone=Asia%2FJakarta&forecast_days=1';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Gagal');
    const data = await res.json();

    const cur = data.current || {};
    const temp = Math.round(cur.temperature_2m ?? 30);
    const rainMm = Number((cur.precipitation ?? cur.rain ?? 0).toFixed(1));
    const desc = decodeWeatherCodeId(cur.weather_code);

    const currentHour = new Date().getHours();
    const hourlyPrecip = data.hourly && Array.isArray(data.hourly.precipitation) ? data.hourly.precipitation : [];
    const next6h = [1, 2, 3, 4, 5, 6].map((offset) => Number(hourlyPrecip[currentHour + offset] ?? rainMm));

    Object.assign(liveWeatherSurabaya, {
      temp,
      rainMm,
      weatherText: desc,
      hourlyRain6h: next6h,
      lastUpdated:
        new Intl.DateTimeFormat('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit'
        }).format(new Date()) + ' WIB'
    });

    state.sensors.forEach((s, idx) => {
      const avgRain6h = next6h.reduce((a, b) => a + b, 0) / 6;
      const effectiveRain = Math.max(rainMm, avgRain6h);
      const sensitivity =
        s.river.includes('Lamong') || s.river.includes('Wonokromo') || s.river.includes('Pegirian') ? 1.45 : 1.0;
      s.rate =
        effectiveRain > 0.2
          ? Number((effectiveRain * 2.4 * sensitivity).toFixed(1))
          : Number((idx % 3 === 0 ? -0.4 : 0.3).toFixed(1));
    });

    const pillText = `${temp}C - ${desc} - ${rainMm} mm/j`;
    const wPill = document.getElementById('liveSurabayaWeatherPill');
    const aPill = document.getElementById('liveAdminWeatherPill');
    if (wPill) wPill.textContent = pillText;
    if (aPill) aPill.textContent = pillText;

    emit('weather:updated');
  } catch (err) {
    const wPill = document.getElementById('liveSurabayaWeatherPill');
    const aPill = document.getElementById('liveAdminWeatherPill');
    if (wPill) wPill.textContent = 'Surabaya Live';
    if (aPill) aPill.textContent = 'Surabaya Live';
  }
}

export function startRealtimeClockAndWeather() {
  updateLiveWibClock();
  setInterval(updateLiveWibClock, 1000);
  fetchLiveSurabayaWeather();
  setInterval(fetchLiveSurabayaWeather, 5 * 60 * 1000);
}

export function initCrossTabStorageSync() {
  window.addEventListener('storage', (e) => {
    if (e.key === DATA_KEY && e.newValue) {
      reloadStateFromStorage();
      const session = getActiveSession();
      if (!session) return;
      emit('storage:synced', session);
    }
  });
}
