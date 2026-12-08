/**
 * Visualisasi & Simulasi 6 Struktur Data (Stack, Queue, Linked List, Rekursif, Tree, Graph)
 */

import { getStatusInfo, logActivity, reportUndoStack, state } from '../core/state.js';
import { notifyToast, renderBadge } from '../core/ui.js';

// Adjacency List (Directed Graph: Hulu -> Hilir Sungai Surabaya)
const RIVER_FLOW_GRAPH = {
  'SBY-RIV-01': ['SBY-RIV-02', 'SBY-RIV-03'], // Kali Surabaya -> Wonokromo & Kalimas
  'SBY-RIV-02': ['SBY-RIV-04'],               // Wonokromo -> Muara Timur
  'SBY-RIV-03': ['SBY-RIV-05'],               // Kalimas -> Jembatan Merah
  'SBY-RIV-06': ['SBY-RIV-07']                // Kali Lamong -> Romokalisari
};

// Fungsi Rekursif murni untuk menghitung prediksi TMA jam ke-n
function prediksiTmaRekursif(baseLevel, ratePerHour, jamKe) {
  if (jamKe <= 0) return baseLevel; // Base case
  return Number((prediksiTmaRekursif(baseLevel, ratePerHour, jamKe - 1) + ratePerHour * 0.85).toFixed(1));
}

export function renderDataStructuresTab() {
  const stackEl = document.getElementById('dsStackVisual');
  if (!stackEl) return;

  // 1. Render STACK (LIFO)
  stackEl.innerHTML =
    reportUndoStack.length === 0
      ? '<span class="text-muted">[TOP] → Kosong (Belum ada perubahan status)</span>'
      : [...reportUndoStack]
          .reverse()
          .map(
            (item, idx) =>
              `<div>${idx === 0 ? '<strong>[TOP]</strong> ' : '      '}ID: ${item.id} (Prev: ${item.prevStatus})</div>`
          )
          .join('');

  // 2. Render QUEUE (FIFO)
  const queueEl = document.getElementById('dsQueueVisual');
  const waiting = state.reports.filter((r) => r.status === 'Baru');
  queueEl.innerHTML =
    waiting.length === 0
      ? '<span class="text-muted">[FRONT] → Antrean kosong</span>'
      : waiting
          .map(
            (r, i) =>
              `<div>${i === 0 ? '<strong>[FRONT]</strong> ' : i === waiting.length - 1 ? '<strong>[REAR]</strong>  ' : '        '}${r.id} • ${r.location} ${r.isCrowded ? '(Prioritas Padat)' : ''}</div>`
          )
          .join('');

  // 3. Render LINKED LIST
  const llEl = document.getElementById('dsLinkedListVisual');
  const acts = (state.activities || []).slice(0, 4);
  llEl.innerHTML =
    acts.length === 0
      ? 'HEAD → NULL'
      : acts.map((a, i) => `[${i === 0 ? 'HEAD: ' : ''}${a.type} | ${a.time}]`).join(' ➔ ') + ' ➔ NULL';

  // 4. Render REKURSIF
  const recEl = document.getElementById('dsRecursiveVisual');
  const sel = state.sensors.find((s) => s.id === state.selectedSensorId) || state.sensors[0];
  const steps = [0, 1, 2, 3, 4, 5, 6].map(
    (h) => `f(${h}) = ${prediksiTmaRekursif(sel.waterLevel, sel.rate || 1.2, h)} cm`
  );
  recEl.innerHTML = `<div class="fw-bold mb-1">${sel.river} (Base f(0) = ${sel.waterLevel} cm):</div>` + steps.join(' → ');

  // 5. Render TREE (Root -> Branch -> Leaf)
  const treeEl = document.getElementById('dsTreeVisual');
  const groups = {};
  state.sensors.forEach((s) => {
    const branch = s.density || 'Umum';
    if (!groups[branch]) groups[branch] = [];
    groups[branch].push(s);
  });
  treeEl.innerHTML =
    `<div class="fw-bold">📁 Root: Kota Surabaya (15 Pos)</div>` +
    Object.entries(groups)
      .map(
        ([branch, nodes]) => `
      <div class="ms-3 mt-1">
        <div class="fw-semibold">├── 📂 Zona Kepadatan: ${branch} (${nodes.length})</div>
        ${nodes
          .map((n) => {
            const st = getStatusInfo(n);
            return `<div class="ms-4 text-muted">└── 📄 ${n.river} (${n.waterLevel} cm) ${renderBadge(st.key, st.label)}</div>`;
          })
          .join('')}
      </div>`
      )
      .join('');

  // 6. Render GRAPH (Adjacency List)
  const graphEl = document.getElementById('dsGraphVisual');
  graphEl.innerHTML = Object.entries(RIVER_FLOW_GRAPH)
    .map(([srcId, targets]) => {
      const src = state.sensors.find((s) => s.id === srcId) || state.sensors[0];
      const targetNames = targets
        .map((tid) => {
          const t = state.sensors.find((s) => s.id === tid);
          return t ? `${t.river} (${t.waterLevel} cm)` : tid;
        })
        .join(', ');
      return `<div class="mb-1"><strong>${src.river} (${src.waterLevel} cm)</strong> ──▶ ${targetNames}</div>`;
    })
    .join('');
}

export function demoPushStack() {
  const sample = state.reports[0];
  if (!sample) return;
  reportUndoStack.push({ id: sample.id, prevStatus: sample.status });
  renderDataStructuresTab();
  notifyToast('Stack Push', `${sample.id} dimasukkan ke puncak stack.`);
}

export function demoInsertLinkedListNode() {
  logActivity('Inspeksi', 'Node log ditambahkan ke Head Linked List');
  renderDataStructuresTab();
  notifyToast('Linked List', 'Node baru disisipkan di posisi HEAD.');
}

export function demoPropagateGraphFlood() {
  const hulu = state.sensors[0];
  hulu.waterLevel = Math.min(280, hulu.waterLevel + 15);
  
  const neighbors = RIVER_FLOW_GRAPH[hulu.id] || [];
  neighbors.forEach((nid) => {
    const hilir = state.sensors.find((s) => s.id === nid);
    if (hilir) hilir.waterLevel = Math.min(280, hilir.waterLevel + 10);
  });
  if (typeof window.syncAdminViews === 'function') window.syncAdminViews();
  renderDataStructuresTab();
  notifyToast('Graph Propagasi', `Kenaikan ${hulu.river} merambat ke ${neighbors.length} pos hilir.`);
}