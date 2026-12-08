/**
 * 3D IoT Hardware Digital Twin (ESP32 + JSN-SR04T Ultrasonic + Solar Panel + Peilschaal)
 */

import { getStatusInfo, state } from '../core/state.js';
import { notifyToast, renderBadge } from '../core/ui.js';

let iotHardwareViewer = null;

export function initIotHardwareViewer() {
  if (!iotHardwareViewer) {
    iotHardwareViewer = createIotHardwareScene('iotHardware3dViewport');
  }
  setTimeout(resizeIotViewer, 60);
  syncIotHardwareView();
}

export function resizeIotViewer() {
  if (!iotHardwareViewer || !iotHardwareViewer.container) return;
  const w = iotHardwareViewer.container.clientWidth;
  const h = iotHardwareViewer.container.clientHeight;
  if (w > 10 && h > 10) {
    iotHardwareViewer.camera.aspect = w / h;
    iotHardwareViewer.camera.updateProjectionMatrix();
    iotHardwareViewer.renderer.setSize(w, h);
  }
}

function createIotHardwareScene(containerId) {
  const container = document.getElementById(containerId);
  const THREE = window.THREE;
  if (!container || !THREE) return null;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f2233);

  const w = container.clientWidth || 560;
  const h = container.clientHeight || 360;
  const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
  camera.position.set(2.4, 2.1, 5.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.target.set(0, 0.35, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.78));
  const dir = new THREE.DirectionalLight(0xffffff, 0.95);
  dir.position.set(5, 8, 5);
  scene.add(dir);

  // Saluran beton & tanggul sungai
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
  const bed = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.25, 3.0), concreteMat);
  bed.position.set(0, -1.45, 0);
  const bank = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.35, 3.0), concreteMat);
  bank.position.set(-1.72, -0.35, 0);
  scene.add(bed, bank);

  // Mistar ukur Peilschaal
  const ruler = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 2.15, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xf7d969, roughness: 0.4 })
  );
  ruler.position.set(-1.08, -0.35, 0.55);
  scene.add(ruler);

  // Permukaan air dinamis
  const waterMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.3, 1.0, 2.9),
    new THREE.MeshStandardMaterial({ color: 0x37a9d6, transparent: true, opacity: 0.82, roughness: 0.2 })
  );
  waterMesh.position.set(0.55, -0.8, 0);
  scene.add(waterMesh);

  // Tiang & lengan kantilever galvanis
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.3 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.25, 16), steelMat);
  pole.position.set(-1.6, 1.6, 0);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.09, 0.09), steelMat);
  arm.position.set(-0.48, 2.25, 0);
  scene.add(pole, arm);

  // Panel surya di puncak tiang
  const solarFrame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.86), steelMat);
  solarFrame.position.set(-1.6, 3.25, 0);
  solarFrame.rotation.z = -0.32;
  const solarCell = new THREE.Mesh(
    new THREE.BoxGeometry(1.04, 0.07, 0.78),
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.5, roughness: 0.25 })
  );
  solarCell.position.copy(solarFrame.position);
  solarCell.rotation.copy(solarFrame.rotation);
  scene.add(solarFrame, solarCell);

  // Boks Panel IP65 + PCB ESP32 & Baterai LiFePO4 di dalamnya
  const boxBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.84, 0.45),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
  );
  boxBody.position.set(-1.26, 1.45, 0);
  const espBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.48, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x16876c, roughness: 0.35 })
  );
  espBoard.position.set(-1.26, 1.52, 0.14);
  const batteryPack = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.22, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b })
  );
  batteryPack.position.set(-1.26, 1.18, 0.12);
  scene.add(boxBody, espBoard, batteryPack);

  // Pintu boks panel berengsel (bisa dibuka/tutup)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.56, 1.45, 0.23);
  const doorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.84, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x249ea0, roughness: 0.35 })
  );
  doorMesh.position.set(0.3, 0, 0);
  doorPivot.add(doorMesh);
  scene.add(doorPivot);

  // LED Indikator Status
  const ledMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x16a36a })
  );
  ledMesh.position.set(-1.26, 1.94, 0.18);
  scene.add(ledMesh);

  // Kepala Sensor Ultrasonik JSN-SR04T
  const sensorHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.24, 18),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.4 })
  );
  sensorHead.position.set(0.65, 2.12, 0);
  scene.add(sensorHead);

  // Gelombang pantul ultrasonik
  const sonarRings = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.16, 0.22, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0.65, 1.9, 0);
    sonarRings.push(ring);
    scene.add(ring);
  }

  const sceneObj = {
    container, scene, camera, renderer, controls,
    waterMesh, doorPivot, ledMesh, sonarRings, casingOpen: false
  };

  function animate(now) {
    requestAnimationFrame(animate);
    controls.update();
    const t = now * 0.001;

    const targetAngle = sceneObj.casingOpen ? -1.85 : 0;
    doorPivot.rotation.y += (targetAngle - doorPivot.rotation.y) * 0.12;

    const sel = state.sensors.find((x) => x.id === state.selectedSensorId) || state.sensors[0];
    const st = getStatusInfo(sel);
    const waterH = Math.max(0.25, Math.min(2.1, (sel.waterLevel / 280) * 2.0));
    waterMesh.scale.y = waterH;
    waterMesh.position.y = -1.32 + waterH * 0.5;
    waterMesh.material.color.set(st.color);
    ledMesh.material.color.set(st.color);

    const waterTopY = waterMesh.position.y + waterH * 0.5;
    const sensorBottomY = 1.98;
    const span = Math.max(0.3, sensorBottomY - waterTopY);

    sonarRings.forEach((ring, idx) => {
      const phase = (t * 0.9 + idx / 3) % 1;
      ring.position.y = sensorBottomY - phase * span;
      const sc = 0.7 + phase * 2.2;
      ring.scale.set(sc, sc, 1);
      ring.material.opacity = (1 - phase) * 0.78;
    });

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  window.addEventListener('resize', resizeIotViewer);
  return sceneObj;
}

export function toggleIotHardwareCasing() {
  if (!iotHardwareViewer) return;
  iotHardwareViewer.casingOpen = !iotHardwareViewer.casingOpen;
  const btn = document.getElementById('btnToggleIotCasing');
  if (btn) btn.textContent = iotHardwareViewer.casingOpen ? 'Tutup Boks Panel ESP32' : 'Buka Boks Panel ESP32';
}

export function pingAllIotDevices() {
  state.sensors.forEach((s) => {
    const delta = Math.floor(Math.random() * 5) - 2;
    s.waterLevel = Math.max(60, Math.min(280, s.waterLevel + delta));
  });
  syncIotHardwareView();
  if (typeof window.syncAdminViews === 'function') window.syncAdminViews();
  notifyToast('Ping IoT Berhasil', `Seluruh ${state.sensors.length} node ESP32 + JSN-SR04T merespons.`);
}

export function syncIotHardwareView() {
  const labelEl = document.getElementById('iotHardwareLabel');
  if (!labelEl) return;

  const selected = state.sensors.find((s) => s.id === state.selectedSensorId) || state.sensors[0];
  const st = getStatusInfo(selected);
  const iotCode = selected.id.replace('SBY-RIV-', 'IOT-SBY-');

  const iotSel = document.getElementById('iotDeviceSelector');
  if (iotSel) {
    iotSel.innerHTML = state.sensors
      .map((s) => {
        const code = s.id.replace('SBY-RIV-', 'IOT-SBY-');
        return `<option value="${s.id}" ${s.id === state.selectedSensorId ? 'selected' : ''}>${code} — ${s.river} (${s.label})</option>`;
      })
      .join('');
  }

  labelEl.textContent = `${iotCode} • ${selected.river} (${selected.label})`;
  document.getElementById('iotReadoutTma').textContent = `${selected.waterLevel} cm`;
  document.getElementById('iotReadoutDist').textContent = `${Math.max(10, 300 - selected.waterLevel)} cm`;

  document.getElementById('iotJsonPayloadBox').textContent = JSON.stringify({
    device_id: iotCode,
    pos_id: selected.id,
    sungai: selected.river,
    tma_cm: selected.waterLevel,
    jarak_ultrasonik_cm: Math.max(10, 300 - selected.waterLevel),
    status: st.label
  });

  document.getElementById('adminIotNodesTableBody').innerHTML = state.sensors
    .map((s) => {
      const ist = getStatusInfo(s);
      const code = s.id.replace('SBY-RIV-', 'IOT-SBY-');
      return `<tr>
        <td class="mono fw-bold" style="color:var(--teal-deep);">${code}</td>
        <td><div class="fw-bold">${s.river} — ${s.label}</div><div class="small text-muted">${s.location}</div></td>
        <td class="mono fw-bold">${s.waterLevel} cm</td>
        <td class="mono">${Math.max(10, 300 - s.waterLevel)} cm</td>
        <td>${renderBadge(ist.key, ist.label)}</td>
        <td>
          <button class="btn-alv-yellow btn-sm py-1 px-2.5" onclick="selectGlobalSensor('${s.id}')">Inspeksi 3D</button>
        </td>
      </tr>`;
    })
    .join('');
}