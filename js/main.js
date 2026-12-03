/**
 * 1. DEMO CREDENTIALS & SESSION STORAGE AUTHENTICATION
 */
const DEMO_ACCOUNTS = {
  'warga@alirvance.demo': { pass: 'Warga123!', role: 'warga', name: 'Ibu Ratna Sari' },
  'admin@alirvance.demo': { pass: 'Admin123!', role: 'admin', name: 'Command Center 112 Surabaya' },
  'petugas@alirvance.demo': { pass: 'Petugas123!', role: 'petugas', name: 'Pak Hendro Prasetyo' }
};

const SESSION_KEY = 'alirvance_surabaya_session_v1';
const DATA_KEY = 'alirvance_surabaya_river_data_v1';

const INITIAL_DATA = {
  selectedSensorId: 'SBY-RIV-01',
  thresholds: { waspada: 180, siaga: 220, bahaya: 250 },
  sensors: [
    {
      id: 'SBY-RIV-01',
      label: 'Pos Gunungsari',
      name: 'Bendung Gunungsari',
      river: 'Kali Surabaya',
      location: 'Jl. Gunungsari • Karangpilang / Wonokromo',
      dim: '18 × 2.8 m',
      density: 'Kawasan Padat Penduduk',
      isCrowded: true,
      floodZoneInfo: 'Zona Rawan Banjir: Bantaran Gunungsari & Ketintang (meluap saat kiriman Kali Brantas).',
      waterLevel: 145,
      rate: 2.0,
      online: true,
      coords: [-5.5, -2.2],
      history: [128, 132, 135, 130, 136, 138, 134, 140, 152, 142, 139, 146, 143, 145]
    },
    {
      id: 'SBY-RIV-02',
      label: 'Pos Jagir',
      name: 'Pintu Air Jagir',
      river: 'Kali Wonokromo',
      location: 'Jl. Raya Wonokromo / Jagir',
      dim: '22 × 2.8 m',
      density: 'Daerah Ramai / Jalan Protokol',
      isCrowded: true,
      floodZoneInfo: 'Zona Rawan Banjir: Simpang Wonokromo, Ngagel & Bratang (lalu lintas sangat padat).',
      waterLevel: 186,
      rate: 5.5,
      online: true,
      coords: [-0.8, 1.5],
      history: [152, 156, 160, 164, 168, 170, 172, 175, 189, 179, 181, 184, 185, 186]
    },
    {
      id: 'SBY-RIV-03',
      label: 'Pos Gubeng',
      name: 'Pintu Air Gubeng',
      river: 'Kali Mas Tengah',
      location: 'Jl. Gubeng Pojok / Kertajaya',
      dim: '16 × 2.8 m',
      density: 'Daerah Ramai / Jalan Protokol',
      isCrowded: true,
      floodZoneInfo: 'Zona Rawan Banjir: Kertajaya, Dharmahusada & Gubeng (kawasan pusat aktivitas warga).',
      waterLevel: 154,
      rate: 1.5,
      online: true,
      coords: [1.8, -2.8],
      history: [142, 144, 145, 143, 146, 148, 147, 150, 158, 151, 152, 153, 153, 154]
    },
    {
      id: 'SBY-RIV-04',
      label: 'Pos Kedurus',
      name: 'Pos Pantau Kali Kedurus',
      river: 'Kali Kedurus',
      location: 'Karangpilang / Wiyung Surabaya Barat',
      dim: '14 × 2.8 m',
      density: 'Kawasan Padat Penduduk',
      isCrowded: true,
      floodZoneInfo: 'Zona Rawan Banjir: Kedurus, Dukuh Kupang & Banyu Urip saat hujan lokal deras.',
      waterLevel: 162,
      rate: 3.0,
      online: true,
      coords: [-7.2, 3.6],
      history: [140, 143, 146, 148, 150, 151, 153, 155, 166, 157, 159, 160, 161, 162]
    },
    {
      id: 'SBY-RIV-05',
      label: 'Pos Petekan',
      name: 'Pintu Air Petekan',
      river: 'Kali Mas Hilir',
      location: 'Krembangan / Perak Timur Surabaya Utara',
      dim: '15 × 2.8 m',
      density: 'Daerah Ramai / Pelabuhan',
      isCrowded: true,
      floodZoneInfo: 'Zona Rawan Banjir & Rob: Krembangan, Perak Timur & Pegirian saat pasang air laut.',
      waterLevel: 158,
      rate: 2.2,
      online: true,
      coords: [2.2, -5.6],
      history: [145, 147, 149, 150, 152, 151, 153, 154, 161, 155, 156, 157, 157, 158]
    },
    {
      id: 'SBY-RIV-06',
      label: 'Bozem Wonorejo',
      name: 'Bozem & Muara Wonorejo',
      river: 'Kali Wonokromo Hilir',
      location: 'Rungkut / MERR Surabaya Timur',
      dim: '24 × 2.8 m',
      density: 'Permukiman & MERR',
      isCrowded: false,
      floodZoneInfo: 'Zona Rawan Banjir: Rungkut Industri & Kendangsari bila pompa bozem terhambat.',
      waterLevel: 138,
      rate: 0.8,
      online: true,
      coords: [6.4, 3.2],
      history: [130, 131, 132, 132, 133, 134, 134, 135, 141, 136, 137, 137, 138, 138]
    }
  ],
  reports: [
    {
      id: 'BJR-301',
      reporter: 'Ibu Ratna Sari',
      location: 'Jl. Raya Wonokromo / Pintu Air Jagir',
      density: 'Daerah Ramai / Jalan Protokol',
      isCrowded: true,
      category: 'Banjir 30–50 cm (Selutut Orang Dewasa)',
      desc: 'Genangan air di jalur protokol depan terminal membuat antrean kendaraan panjang.',
      status: 'Damkar Meluncur',
      time: 'Hari ini, 13:10 WIB',
      photo: ''
    },
    {
      id: 'BJR-302',
      reporter: 'Bapak Budi Santoso',
      location: 'Karangpilang / Bantaran Kali Kedurus',
      density: 'Kawasan Padat Penduduk',
      isCrowded: true,
      category: 'Luapan Tanggul Sungai',
      desc: 'Air sungai mulai merembes ke jalan perkampungan padat penduduk.',
      status: 'Baru',
      time: 'Hari ini, 13:25 WIB',
      photo: ''
    }
  ],
  damkarDispatches: [
    {
      id: 'DMK-112-09',
      reporter: 'Ibu Ratna Sari',
      phone: '0812-3456-7890',
      location: 'Jl. Raya Wonokromo / Pintu Air Jagir',
      rayon: 'Pos DPKP Rayon IV Wonokromo (ETA 5 Menit)',
      unit: '1 Unit Pompa Portable + Tim Pengurai Kemacetan',
      notes: 'Banyak kendaraan & warga melintas, butuh pengamanan segera.',
      status: 'Unit Meluncur',
      time: '13:15 WIB'
    }
  ],
  officerTasks: [
    {
      id: 'TGS-01',
      title: 'Pengaturan Daun Pintu Air Jagir (Kali Wonokromo)',
      location: 'Pintu Air Jagir, Wonokromo',
      priority: 'Tinggi',
      status: 'Menunggu',
      desc: 'Pantau TMA yang mencapai 186 cm (Waspada) dan koordinasikan bukaan pintu air.'
    },
    {
      id: 'TGS-02',
      title: 'Pembersihan Sampah Saringan Bendung Gunungsari',
      location: 'Bendung Gunungsari, Kali Surabaya',
      priority: 'Sedang',
      status: 'Menunggu',
      desc: 'Angkat eceng gondok dan sampah kiriman hulu di depan kisi saringan.'
    },
    {
      id: 'TGS-03',
      title: 'Inspeksi Pompa Bozem Wonorejo Rungkut',
      location: 'Bozem Wonorejo, Surabaya Timur',
      priority: 'Sedang',
      status: 'Menunggu',
      desc: 'Pastikan 3 pompa banjir utama siap beroperasi menghadapi hujan sore.'
    }
  ],
  completedInspections: [
    {
      id: 'TGS-00',
      title: 'Pengecekan Pintu Air Gubeng Kali Mas',
      location: 'Jl. Gubeng Pojok, Surabaya',
      trash: 'Pintu Air Dibuka Bertahap (Aliran Lancar)',
      larvae: 'Aman Terkendali Tanpa Evakuasi',
      time: 'Hari ini, 09:30 WIB',
      note: 'Aliran menuju Kali Mas hilir lancar.'
    }
  ]
};

let state = loadState();
let floodSimTimer = null;
let activeTaskIdForInspection = 'TGS-01';
let lastSubmittedReportLocation = 'Jl. Raya Wonokromo / Pintu Air Jagir';
let showFloodZonesOnMap = true;

function loadState() {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    return raw ? { ...JSON.parse(JSON.stringify(INITIAL_DATA)), ...JSON.parse(raw) } : JSON.parse(JSON.stringify(INITIAL_DATA));
  } catch (e) {
    return JSON.parse(JSON.stringify(INITIAL_DATA));
  }
}

function persistState() {
  try { localStorage.setItem(DATA_KEY, JSON.stringify(state)); } catch (e) {}
}

function getStatusInfo(sensor) {
  if (!sensor.online) return { key: 'offline', label: 'Offline', wargaLabel: 'Perawatan', color: '#87918D' };
  const t = state.thresholds;
  if (sensor.waterLevel >= t.bahaya) return { key: 'bahaya', label: 'Bahaya', wargaLabel: 'Bahaya Banjir', color: '#D94343' };
  if (sensor.waterLevel >= t.siaga) return { key: 'siaga', label: 'Siaga', wargaLabel: 'Siaga Banjir', color: '#EB843A' };
  if (sensor.waterLevel >= t.waspada) return { key: 'waspada', label: 'Waspada', wargaLabel: 'Waspada', color: '#E5AD36' };
  return { key: 'normal', label: 'Normal', wargaLabel: 'Normal', color: '#16A36A' };
}

function getPredictedLevel(sensor, hoursAhead) {
  const ratePerHour = Math.max(-8, sensor.rate);
  return Math.max(60, Math.min(280, Math.round(sensor.waterLevel + ratePerHour * hoursAhead)));
}

function renderBadge(key, text) {
  return `<span class="badge-status st-${key}">${text}</span>`;
}

function notifyToast(title, desc, isEmergency = false) {
  const stack = document.getElementById('toastStack');
  const el = document.createElement('div');
  el.className = `toast-item ${isEmergency ? 'emergency' : ''}`;
  el.innerHTML = `<div class="fw-bold small">${title}</div><div class="small text-muted mt-0.5">${desc}</div>`;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

function toggleRoleSidebar(sidebarId, open) {
  document.getElementById(sidebarId).classList.toggle('open', open);
}

/**
 * =========================================================================
 * EMERGENCY DAMKAR 112 DISPATCH MODAL LOGIC
 * =========================================================================
 */
function openDamkarModal(locationName, reasonText) {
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
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
  lucide.createIcons();
}

function triggerDamkarForSelectedStation() {
  const s = state.sensors.find(x => x.id === state.selectedSensorId) || state.sensors[0];
  const st = getStatusInfo(s);
  openDamkarModal(
    `${s.name} (${s.location})`,
    `TMA ${s.waterLevel} cm (${st.label}) • ${s.density}. Permintaan kesiapsiagaan / bantuan unit rescue DPKP Surabaya.`
  );
}

function openDamkarFromLastReport() {
  openDamkarModal(
    lastSubmittedReportLocation,
    'Laporan banjir warga di kawasan ramai / padat penduduk membutuhkan penanganan cepat armada Damkar 112.'
  );
}

function confirmDamkarDispatch(e) {
  e.preventDefault();
  const reporter = document.getElementById('damkarReporterNameInput')?.value.trim() || 'Warga (Tanpa Nama)';
  const phone = document.getElementById('damkarReporterPhoneInput')?.value.trim() || '-';
  const loc = document.getElementById('damkarTargetLocation').textContent;
  const rayon = document.getElementById('damkarRayonSelect').value;
  const unit = document.getElementById('damkarUnitType').value;
  const notes = document.getElementById('damkarNotesInput')?.value.trim() || '';

  state.damkarDispatches.unshift({
    id: 'DMK-112-' + Math.floor(10 + Math.random() * 89),
    reporter,
    phone,
    location: loc,
    rayon,
    unit,
    notes,
    status: 'Unit Meluncur',
    time: 'Baru saja'
  });

  const matchingReport = state.reports.find(r => loc.includes(r.location) || r.location.includes(loc));
  if (matchingReport) matchingReport.status = 'Damkar Meluncur';

  persistState();
  const modalEl = document.getElementById('damkarDispatchModal');
  bootstrap.Modal.getInstance(modalEl)?.hide();

  syncAdminViews();
  renderAdminReportsTable();
  renderWargaHistory();
  notifyToast('Sinyal Darurat 112 Terkirim!', `Pelapor: ${reporter} (${phone}) • ${rayon} menuju ${loc}.`, true);
}

/**
 * =========================================================================
 * AUTHENTICATION & ROUTE GUARDING
 * =========================================================================
 */
function getActiveSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function hideAllMainShells() {
  ['publicShell', 'loginShell', 'wargaShell', 'adminShell', 'petugasShell'].forEach(id => {
    document.getElementById(id).classList.add('d-none-view');
  });
}

function showPublicPage(subpage = 'landing') {
  hideAllMainShells();
  document.getElementById('publicShell').classList.remove('d-none-view');
  document.getElementById('publicLandingView').classList.toggle('d-none-view', subpage !== 'landing');
  document.getElementById('publicAboutView').classList.toggle('d-none-view', subpage !== 'about');
  document.getElementById('navPubLanding').classList.toggle('active', subpage === 'landing');
  document.getElementById('navPubAbout').classList.toggle('active', subpage === 'about');
  if (subpage === 'landing') {
    initHero3D();
    setTimeout(() => resizeViewer('hero'), 50);
  }
  lucide.createIcons();
}

function openLoginPage() {
  hideAllMainShells();
  document.getElementById('loginShell').classList.remove('d-none-view');
  document.getElementById('loginErrorBox').classList.add('d-none');
  initLogin3D();
  setTimeout(() => resizeViewer('login'), 50);
  lucide.createIcons();
}

function exitLoginToPublic() { showPublicPage('landing'); }

function fillDemoCredentials(role) {
  const map = {
    warga: ['warga@alirvance.demo', 'Warga123!'],
    admin: ['admin@alirvance.demo', 'Admin123!'],
    petugas: ['petugas@alirvance.demo', 'Petugas123!']
  };
  document.getElementById('loginEmail').value = map[role][0];
  document.getElementById('loginPassword').value = map[role][1];
  document.getElementById('loginErrorBox').classList.add('d-none');
}

function togglePasswordVisibility() {
  const inp = document.getElementById('loginPassword');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

function handleLoginSubmit(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  const errBox = document.getElementById('loginErrorBox');

  if (!email || !password) {
    errBox.classList.remove('d-none');
    document.getElementById('loginErrorText').textContent = 'Harap masukkan email dan kata sandi.';
    return;
  }

  const account = DEMO_ACCOUNTS[email];
  if (!account || account.pass !== password) {
    errBox.classList.remove('d-none');
    document.getElementById('loginErrorText').textContent = 'Akun atau kata sandi tidak cocok dengan kredensial demo.';
    return;
  }

  const sessionData = { email, role: account.role, name: account.name, loggedInAt: Date.now() };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));

  routeToRoleWorkspace(sessionData);
  notifyToast(`Selamat Datang, ${account.name}`, `Masuk sebagai ${account.role.toUpperCase()}`);
}

function routeToRoleWorkspace(session) {
  if (!session) { openLoginPage(); return; }
  hideAllMainShells();

  if (session.role === 'warga') {
    document.getElementById('wargaShell').classList.remove('d-none-view');
    document.getElementById('wargaGreetingName').textContent = `Halo, ${session.name}`;
    document.getElementById('wargaHeaderUser').textContent = session.name;
    document.getElementById('wargaProfileName').textContent = session.name;
    document.getElementById('wargaProfileEmail').textContent = session.email;
    switchWargaTab('beranda');
  } else if (session.role === 'admin') {
    document.getElementById('adminShell').classList.remove('d-none-view');
    document.getElementById('adminSidebarUser').textContent = session.name;
    switchAdminTab('overview');
  } else if (session.role === 'petugas') {
    document.getElementById('petugasShell').classList.remove('d-none-view');
    switchPetugasTab('tugas');
  }
  lucide.createIcons();
}

function logoutSession() {
  stopFloodSimulation();
  sessionStorage.removeItem(SESSION_KEY);
  showPublicPage('landing');
  notifyToast('Sesi Berakhir', 'Anda telah keluar dari sistem Alirvance.');
}

/**
 * =========================================================================
 * REUSABLE THREE.JS SURABAYA RIVER & SLUICE GATE DIGITAL TWIN
 * =========================================================================
 */
const viewers = {};

function createSurabayaThreeScene(containerId, options = { mode: 'riverMap', autoRotate: false }) {
  const container = document.getElementById(containerId);
  if (!container || typeof THREE === 'undefined') return null;

  const oldCanvas = container.querySelector('canvas');
  if (oldCanvas) oldCanvas.remove();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(options.bg || '#E3F3F7');

  const w = container.clientWidth || 600;
  const h = container.clientHeight || 400;
  const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 140);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.insertBefore(renderer.domElement, container.firstChild);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.autoRotate = !!options.autoRotate;
  controls.autoRotateSpeed = 0.75;
  controls.maxPolarAngle = Math.PI / 2.1;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8BA69B, 0.92));
  const sun = new THREE.DirectionalLight(0xffffff, 0.8);
  sun.position.set(14, 22, 12);
  scene.add(sun);

  const beaconMeshes = {};
  const floodZoneMeshes = [];
  let waterMeshes = [];
  let gateGroup = null;
  let flowArrows = [];

  if (options.mode === 'cutaway') {
    camera.position.set(7.4, 5.4, 8.2);

    const creamConcrete = new THREE.MeshStandardMaterial({ color: 0xE6DFD1, roughness: 0.85 });
    const creamTrim = new THREE.MeshStandardMaterial({ color: 0xD2C8B6, roughness: 0.8 });
    const terracottaRoof = new THREE.MeshStandardMaterial({ color: 0xD96B43, roughness: 0.7 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: 0x3D464D, metalness: 0.35, roughness: 0.5 });
    const redCrossbar = new THREE.MeshStandardMaterial({ color: 0xB83A3A, roughness: 0.5 });

    const embankment = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.35, 6.2), new THREE.MeshStandardMaterial({ color: 0xC8DCE0 }));
    embankment.position.y = -0.175;
    scene.add(embankment);

    const bed = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.32, 4.4), creamTrim);
    bed.position.y = 0.16;
    scene.add(bed);

    const leftChannelWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.85, 0.42), creamConcrete);
    leftChannelWall.position.set(0, 1.08, -2.0);
    scene.add(leftChannelWall);

    const rightChannelWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.85, 0.42), creamConcrete);
    rightChannelWall.position.set(0, 1.08, 2.0);
    scene.add(rightChannelWall);

    [-1.85, 1.85].forEach(zPos => {
      const towerBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.85, 0.95), creamConcrete);
      towerBody.position.set(0, 1.58, zPos);
      scene.add(towerBody);

      const towerCap = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.16, 1.08), creamTrim);
      towerCap.position.set(0, 3.05, zPos);
      scene.add(towerCap);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.82, 0.55, 4), terracottaRoof);
      roof.rotation.y = Math.PI / 4;
      roof.position.set(0, 3.38, zPos);
      scene.add(roof);
    });

    [-0.58, 0.58].forEach(zPos => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.55, 0.34), creamConcrete);
      pier.position.set(0, 1.43, zPos);
      scene.add(pier);

      const pierTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.25, 0.42), creamTrim);
      pierTop.position.set(0, 2.75, zPos);
      scene.add(pierTop);
    });

    const topBridge = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.48, 3.6), creamConcrete);
    topBridge.position.set(0, 2.52, 0);
    scene.add(topBridge);

    const bridgeRoof = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.18, 3.65), terracottaRoof);
    bridgeRoof.position.set(0, 2.84, 0);
    scene.add(bridgeRoof);

    [[140, 0x16A36A], [180, 0xE5AD36], [220, 0xEB843A], [250, 0xD94343]].forEach(([cm, col]) => {
      const y = 0.32 + (cm / 280) * 1.65;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: col }));
      strip.position.set(0, y, -1.78);
      scene.add(strip);
    });

    gateGroup = new THREE.Group();
    [-1.16, 0, 1.16].forEach(zBay => {
      const sluicePlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.65, 0.82), darkSteel);
      sluicePlate.position.set(0, 1.25, zBay);
      gateGroup.add(sluicePlate);

      const redBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.86), redCrossbar);
      redBar.position.set(0, 1.75, zBay);
      gateGroup.add(redBar);
    });
    scene.add(gateGroup);

    const water = new THREE.Mesh(
      new THREE.BoxGeometry(7.4, 1.0, 3.56),
      new THREE.MeshStandardMaterial({ color: 0x37A9D6, transparent: true, opacity: 0.84, roughness: 0.2 })
    );
    water.position.set(0, 0.85, 0);
    scene.add(water);
    waterMeshes.push(water);

    const arrowCoords = [
      [-2.3, -0.9], [-2.3, 0.9],
      [-1.1, 0],
      [1.2, -0.9], [1.2, 0.9],
      [2.4, 0]
    ];
    arrowCoords.forEach(([ax, az]) => {
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 3), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
      arrow.rotation.z = -Math.PI / 2;
      arrow.position.set(ax, 1.35, az);
      scene.add(arrow);
      flowArrows.push(arrow);
    });
  } else {
    camera.position.set(0, 16.5, 17.5);

    const cityBase = new THREE.Mesh(new THREE.BoxGeometry(22, 0.45, 18), new THREE.MeshStandardMaterial({ color: 0xD5EAEF }));
    cityBase.position.y = -0.225;
    scene.add(cityBase);

    const riverMat = new THREE.MeshStandardMaterial({ color: 0x37A9D6, roughness: 0.25 });
    const kaliSurabaya = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.12, 1.25), riverMat);
    kaliSurabaya.position.set(-5.2, 0.06, -0.5);
    kaliSurabaya.rotation.y = -0.25;
    scene.add(kaliSurabaya);

    const kaliWonokromo = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.12, 1.15), riverMat);
    kaliWonokromo.position.set(4.5, 0.06, 2.2);
    kaliWonokromo.rotation.y = -0.15;
    scene.add(kaliWonokromo);

    const kaliMas = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.12, 9.5), riverMat);
    kaliMas.position.set(1.6, 0.06, -3.5);
    kaliMas.rotation.y = -0.12;
    scene.add(kaliMas);

    const blocks = [
      [-7.5, -4.5], [-4.8, -4.2], [-2.2, -4.6], [4.4, -4.8], [7.2, -4.2],
      [-8.0, 1.8], [-4.5, 2.6], [-2.2, 3.8], [2.4, 4.4], [5.8, 5.2], [8.2, 0.6]
    ];
    blocks.forEach(([x, z], idx) => {
      const h = 0.9 + (idx % 3) * 0.55;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, h, 1.5),
        new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0xFFFFFF : 0xEEF7F9 })
      );
      b.position.set(x, h / 2, z);
      scene.add(b);
    });

    const floodProneCoords = [
      [-5.2, -1.8, 2.6, '#EB843A'],
      [-0.6, 1.6, 2.9, '#D94343'],
      [1.8, -2.5, 2.4, '#E5AD36'],
      [-7.0, 3.5, 2.4, '#EB843A'],
      [2.2, -5.4, 2.3, '#E5AD36']
    ];
    floodProneCoords.forEach(([x, z, radius, col]) => {
      const zone = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, 0.08, 28),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.28 })
      );
      zone.position.set(x, 0.05, z);
      scene.add(zone);
      floodZoneMeshes.push(zone);
    });

    state.sensors.forEach(s => {
      const st = getStatusInfo(s);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.35), new THREE.MeshStandardMaterial({ color: 0x123B35 }));
      pole.position.set(s.coords[0], 0.675, s.coords[1]);
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 20, 20),
        new THREE.MeshStandardMaterial({ color: st.color, emissive: st.color, emissiveIntensity: 0.3 })
      );
      sphere.position.set(s.coords[0], 1.5, s.coords[1]);
      sphere.userData = { sensorId: s.id };
      scene.add(pole, sphere);
      beaconMeshes[s.id] = sphere;
    });

    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    renderer.domElement.addEventListener('pointerdown', e => {
      const rect = renderer.domElement.getBoundingClientRect();
      ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(ptr, camera);
      const hits = ray.intersectObjects(Object.values(beaconMeshes));
      if (hits.length > 0 && hits[0].object.userData.sensorId) {
        selectGlobalSensor(hits[0].object.userData.sensorId);
      }
    });
  }

  const viewerObj = {
    container, scene, camera, renderer, controls, beaconMeshes, floodZoneMeshes, waterMeshes, gateGroup, flowArrows, coverOpen: false
  };

  function loop() {
    requestAnimationFrame(loop);
    controls.update();

    if (viewerObj.gateGroup) {
      const targetY = viewerObj.coverOpen ? 1.15 : 0;
      viewerObj.gateGroup.position.y += (targetY - viewerObj.gateGroup.position.y) * 0.1;
    }

    if (viewerObj.flowArrows.length > 0) {
      const s = state.sensors.find(x => x.id === state.selectedSensorId) || state.sensors[0];
      const topY = 0.32 + (s.waterLevel / 280) * 1.65;
      viewerObj.flowArrows.forEach(a => {
        a.position.x += 0.025;
        if (a.position.x > 3.1) a.position.x = -3.1;
        a.position.y = topY + 0.04;
      });
    }

    renderer.render(scene, camera);
  }
  loop();

  return viewerObj;
}

function resizeViewer(key) {
  const v = viewers[key];
  if (!v || !v.container) return;
  const w = v.container.clientWidth;
  const h = v.container.clientHeight;
  if (w > 0 && h > 0) {
    v.camera.aspect = w / h;
    v.camera.updateProjectionMatrix();
    v.renderer.setSize(w, h);
  }
}

function initHero3D() {
  if (!viewers.hero) {
    viewers.hero = createSurabayaThreeScene('heroCanvasContainer', { mode: 'cutaway', autoRotate: true });
  }
}

function initLogin3D() {
  if (viewers.login) {
    resizeViewer('login');
    return;
  }

  const container = document.getElementById('login3dContainer');
  if (!container || typeof THREE === 'undefined') return;

  const oldCanvas = container.querySelector('canvas');
  if (oldCanvas) oldCanvas.remove();

  const bounds = { minLat: -7.365, maxLat: -7.190, minLng: 112.635, maxLng: 112.835 };
  const worldW = 220;
  const worldD = 200;

  function toWorld(lat, lng) {
    const nx = (lng - bounds.minLng) / (bounds.maxLng - bounds.minLng);
    const nz = 1 - (lat - bounds.minLat) / (bounds.maxLat - bounds.minLat);
    return { x: (nx - 0.5) * worldW, z: (nz - 0.5) * worldD };
  }

  const roads = [
    { name: 'Jl. Ahmad Yani', type: 'arterial', coords: [[-7.3510, 112.7288], [-7.3350, 112.7302], [-7.3180, 112.7325], [-7.3025, 112.7365]] },
    { name: 'Jl. Raya Darmo - Urip Sumoharjo', type: 'arterial', coords: [[-7.3025, 112.7365], [-7.2910, 112.7385], [-7.2795, 112.7412], [-7.2675, 112.7425]] },
    { name: 'Jl. Tunjungan - Gubernur Suryo - Pemuda', type: 'arterial', coords: [[-7.2675, 112.7425], [-7.2585, 112.7392], [-7.2638, 112.7455], [-7.2652, 112.7510]] },
    { name: 'Jl. Mayjen Sungkono', type: 'arterial', coords: [[-7.2935, 112.7320], [-7.2915, 112.7190], [-7.2888, 112.7055]] },
    { name: 'Jl. HR Muhammad', type: 'arterial', coords: [[-7.2888, 112.7055], [-7.2830, 112.6920], [-7.2785, 112.6810]] },
    { name: 'Jl. MERR', type: 'arterial', coords: [[-7.3450, 112.7820], [-7.3260, 112.7810], [-7.3040, 112.7805], [-7.2820, 112.7815], [-7.2640, 112.7845], [-7.2465, 112.7875]] },
    { name: 'Jl. Kertajaya - Dharmawangsa', type: 'arterial', coords: [[-7.2785, 112.7520], [-7.2782, 112.7650], [-7.2780, 112.7815], [-7.2670, 112.7585]] },
    { name: 'Jl. Raya Gubeng', type: 'arterial', coords: [[-7.2652, 112.7510], [-7.2725, 112.7515], [-7.2795, 112.7495]] },
    { name: 'Jl. Diponegoro', type: 'arterial', coords: [[-7.2965, 112.7345], [-7.2845, 112.7325], [-7.2720, 112.7315], [-7.2625, 112.7310]] },
    { name: 'Jl. Demak - Dupak', type: 'arterial', coords: [[-7.2565, 112.7240], [-7.2460, 112.7225], [-7.2360, 112.7235]] },
    { name: 'Jl. Perak Barat - Kalianak', type: 'arterial', coords: [[-7.2360, 112.7235], [-7.2210, 112.7270], [-7.2075, 112.7295], [-7.2260, 112.6950]] },
    { name: 'Jl. Kenjeran - Kedung Cowek', type: 'arterial', coords: [[-7.2455, 112.7540], [-7.2420, 112.7710], [-7.2395, 112.7880], [-7.2160, 112.7815]] },
    { name: 'Jl. Raya Wiyung', type: 'arterial', coords: [[-7.3045, 112.7235], [-7.3095, 112.7070], [-7.3130, 112.6895], [-7.3160, 112.6710]] },
    { name: 'Jl. Simo Hilir', type: 'arterial', coords: [[-7.2690, 112.7050], [-7.2665, 112.7160], [-7.2785, 112.7065]] },
    { name: 'Jl. Rungkut Industri', type: 'arterial', coords: [[-7.3260, 112.7810], [-7.3275, 112.7640], [-7.3285, 112.7480]] },
    { name: 'Tol Waru - Tanjung Perak', type: 'toll', coords: [[-7.3530, 112.7240], [-7.3240, 112.7160], [-7.2960, 112.7050], [-7.2680, 112.7080], [-7.2430, 112.7165], [-7.2130, 112.7260]] }
  ];

  const rivers = [
    { width: 2.2, coords: [[-7.3015, 112.7385], [-7.2870, 112.7435], [-7.2720, 112.7475], [-7.2595, 112.7450], [-7.2465, 112.7395], [-7.2320, 112.7365], [-7.2120, 112.7345]] },
    { width: 2.6, coords: [[-7.3015, 112.7385], [-7.3045, 112.7560], [-7.3075, 112.7790], [-7.3110, 112.8050], [-7.3140, 112.8250]] },
    { width: 2.5, coords: [[-7.3450, 112.6680], [-7.3280, 112.6950], [-7.3140, 112.7180], [-7.3015, 112.7385]] },
    { width: 1.5, coords: [[-7.2720, 112.7550], [-7.2735, 112.7750], [-7.2750, 112.7960], [-7.2765, 112.8150]] },
    { width: 1.7, coords: [[-7.2480, 112.7010], [-7.2340, 112.6940], [-7.2210, 112.6880]] },
    { width: 1.4, coords: [[-7.2350, 112.7680], [-7.2240, 112.7760], [-7.2130, 112.7820]] }
  ];

  const landmarks = [
    { lat: -7.2624, lng: 112.7388, w: 3.4, d: 2.8, h: 11.5, style: 'mall_tower', color: 0xf8fafc },
    { lat: -7.2591, lng: 112.7475, w: 3.2, d: 2.2, h: 3.6, style: 'civic', color: 0xfef3c7 },
    { lat: -7.2458, lng: 112.7378, w: 1.6, d: 1.6, h: 10.5, style: 'monument', color: 0xffffff },
    { lat: -7.2654, lng: 112.7521, w: 3.0, d: 1.8, h: 3.2, style: 'station', color: 0xe2e8f0 },
    { lat: -7.2683, lng: 112.7582, w: 3.8, d: 2.8, h: 4.5, style: 'campus', color: 0xf1f5f9 },
    { lat: -7.2925, lng: 112.7195, w: 3.4, d: 2.6, h: 10.8, style: 'mall_tower', color: 0xf8fafc },
    { lat: -7.2892, lng: 112.6758, w: 4.2, d: 3.0, h: 11.2, style: 'mall_tower', color: 0xf1f5f9 },
    { lat: -7.3088, lng: 112.7352, w: 3.2, d: 2.4, h: 5.5, style: 'mall_tower', color: 0xfef9c3 },
    { lat: -7.2755, lng: 112.7812, w: 3.2, d: 2.4, h: 6.5, style: 'mall_tower', color: 0xf8fafc },
    { lat: -7.2820, lng: 112.7945, w: 4.2, d: 3.2, h: 4.8, style: 'campus', color: 0xe2e8f0 },
    { lat: -7.2065, lng: 112.7315, w: 4.5, d: 2.6, h: 3.8, style: 'port', color: 0xdbeafe },
    { lat: -7.2070, lng: 112.7805, w: 1.8, d: 4.5, h: 12.5, style: 'suramadu', color: 0xffffff },
    { lat: -7.3365, lng: 112.7155, w: 3.2, d: 3.2, h: 7.8, style: 'mosque', color: 0xecfdf5 }
  ];

  const floodSpots = [
    { lat: -7.3115, lng: 112.6945, sens: 0.72, coastal: false },
    { lat: -7.2690, lng: 112.7055, sens: 0.78, coastal: false },
    { lat: -7.2355, lng: 112.6910, sens: 0.85, coastal: true },
    { lat: -7.2145, lng: 112.7285, sens: 0.80, coastal: true },
    { lat: -7.2465, lng: 112.7225, sens: 0.74, coastal: false },
    { lat: -7.2185, lng: 112.7805, sens: 0.79, coastal: true },
    { lat: -7.2735, lng: 112.7785, sens: 0.70, coastal: false },
    { lat: -7.3080, lng: 112.7825, sens: 0.75, coastal: true },
    { lat: -7.3285, lng: 112.7650, sens: 0.66, coastal: false },
    { lat: -7.3345, lng: 112.7302, sens: 0.64, coastal: false }
  ];

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd8e8f5);
  scene.fog = new THREE.FogExp2(0xd8e8f5, 0.0022);

  const w = container.clientWidth || 640;
  const h = container.clientHeight || 520;
  const camera = new THREE.PerspectiveCamera(45, w / h, 1, 1000);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.insertBefore(renderer.domElement, container.firstChild);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.55;
  controls.maxPolarAngle = Math.PI / 2.15;
  controls.minDistance = 42;
  controls.maxDistance = 195;

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.85);
  hemiLight.position.set(0, 120, 0);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.9);
  dirLight.position.set(85, 140, 75);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  const dShadow = 125;
  dirLight.shadow.camera.left = -dShadow;
  dirLight.shadow.camera.right = dShadow;
  dirLight.shadow.camera.top = dShadow;
  dirLight.shadow.camera.bottom = -dShadow;
  scene.add(dirLight);

  const mapGroup = new THREE.Group();
  scene.add(mapGroup);

  const groundCanvas = document.createElement('canvas');
  groundCanvas.width = 1024;
  groundCanvas.height = 1024;
  const gCtx = groundCanvas.getContext('2d');

  function toPx(lat, lng) {
    const nx = (lng - bounds.minLng) / (bounds.maxLng - bounds.minLng);
    const nz = 1 - (lat - bounds.minLat) / (bounds.maxLat - bounds.minLat);
    return { x: nx * groundCanvas.width, y: nz * groundCanvas.height };
  }

  gCtx.fillStyle = '#e7edf2';
  gCtx.fillRect(0, 0, groundCanvas.width, groundCanvas.height);

  gCtx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  gCtx.lineWidth = 1;
  for (let i = 0; i <= groundCanvas.width; i += 16) {
    gCtx.beginPath();
    gCtx.moveTo(i, 0);
    gCtx.lineTo(i, groundCanvas.height);
    gCtx.stroke();
    gCtx.beginPath();
    gCtx.moveTo(0, i);
    gCtx.lineTo(groundCanvas.width, i);
    gCtx.stroke();
  }

  gCtx.fillStyle = '#7ec4e6';
  gCtx.beginPath();
  let pt = toPx(-7.190, 112.635);
  gCtx.moveTo(pt.x, pt.y);
  pt = toPx(-7.190, 112.835);
  gCtx.lineTo(pt.x, pt.y);
  pt = toPx(-7.365, 112.835);
  gCtx.lineTo(pt.x, pt.y);
  pt = toPx(-7.365, 112.818);
  gCtx.lineTo(pt.x, pt.y);
  pt = toPx(-7.310, 112.816);
  gCtx.lineTo(pt.x, pt.y);
  pt = toPx(-7.255, 112.805);
  gCtx.lineTo(pt.x, pt.y);
  pt = toPx(-7.212, 112.785);
  gCtx.lineTo(pt.x, pt.y);
  pt = toPx(-7.204, 112.735);
  gCtx.lineTo(pt.x, pt.y);
  pt = toPx(-7.218, 112.690);
  gCtx.lineTo(pt.x, pt.y);
  pt = toPx(-7.212, 112.635);
  gCtx.lineTo(pt.x, pt.y);
  gCtx.closePath();
  gCtx.fill();

  gCtx.fillStyle = '#9cd4a6';
  [
    { lat: -7.308, lng: 112.808, rx: 48, ry: 82 },
    { lat: -7.282, lng: 112.794, rx: 32, ry: 28 },
    { lat: -7.295, lng: 112.737, rx: 21, ry: 19 },
    { lat: -7.315, lng: 112.678, rx: 42, ry: 32 }
  ].forEach((gz) => {
    const gp = toPx(gz.lat, gz.lng);
    gCtx.beginPath();
    gCtx.ellipse(gp.x, gp.y, gz.rx, gz.ry, 0, 0, Math.PI * 2);
    gCtx.fill();
  });

  gCtx.lineCap = 'round';
  gCtx.lineJoin = 'round';
  rivers.forEach((rv) => {
    gCtx.strokeStyle = '#67b7df';
    gCtx.lineWidth = rv.width * 4.5;
    gCtx.beginPath();
    rv.coords.forEach((c, idx) => {
      const p = toPx(c[0], c[1]);
      if (idx === 0) gCtx.moveTo(p.x, p.y);
      else gCtx.lineTo(p.x, p.y);
    });
    gCtx.stroke();
  });

  roads.forEach((road) => {
    const isToll = road.type === 'toll';
    gCtx.strokeStyle = isToll ? '#d97706' : '#cbd5e1';
    gCtx.lineWidth = isToll ? 7 : 5.5;
    gCtx.beginPath();
    road.coords.forEach((c, idx) => {
      const p = toPx(c[0], c[1]);
      if (idx === 0) gCtx.moveTo(p.x, p.y);
      else gCtx.lineTo(p.x, p.y);
    });
    gCtx.stroke();

    gCtx.strokeStyle = isToll ? '#fef3c7' : '#ffffff';
    gCtx.lineWidth = isToll ? 4.5 : 3.5;
    gCtx.beginPath();
    road.coords.forEach((c, idx) => {
      const p = toPx(c[0], c[1]);
      if (idx === 0) gCtx.moveTo(p.x, p.y);
      else gCtx.lineTo(p.x, p.y);
    });
    gCtx.stroke();
  });

  const groundTex = new THREE.CanvasTexture(groundCanvas);
  groundTex.anisotropy = 4;
  const groundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(worldW, worldD),
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.9, metalness: 0.05 })
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  mapGroup.add(groundMesh);

  const riverMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.15 });
  rivers.forEach((rv) => {
    const pts = rv.coords.map((c) => {
      const p = toWorld(c[0], c[1]);
      return new THREE.Vector3(p.x, 0.12, p.z);
    });
    const pos = [];
    const idx = [];
    const halfW = rv.width * 0.5;
    for (let i = 0; i < pts.length; i++) {
      const curr = pts[i];
      const prev = i > 0 ? pts[i - 1] : curr;
      const next = i < pts.length - 1 ? pts[i + 1] : curr;
      const dir = new THREE.Vector3().subVectors(next, prev).normalize();
      const perp = new THREE.Vector3(-dir.z, 0, dir.x);
      const l = new THREE.Vector3().copy(curr).addScaledVector(perp, halfW);
      const r = new THREE.Vector3().copy(curr).addScaledVector(perp, -halfW);
      pos.push(l.x, l.y, l.z, r.x, r.y, r.z);
      if (i < pts.length - 1) {
        const b = i * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    mapGroup.add(new THREE.Mesh(geo, riverMat));
  });

  landmarks.forEach((lm) => {
    const p = toWorld(lm.lat, lm.lng);
    const grp = new THREE.Group();
    grp.position.set(p.x, 0, p.z);
    const mat = new THREE.MeshStandardMaterial({ color: lm.color, roughness: 0.55, metalness: 0.1 });
    if (lm.style === 'monument') {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.65, lm.h, 12), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      spire.position.y = lm.h * 0.5;
      spire.castShadow = true;
      grp.add(spire);
    } else if (lm.style === 'mall_tower') {
      const podH = lm.h * 0.35;
      const pod = new THREE.Mesh(new THREE.BoxGeometry(lm.w, podH, lm.d), mat);
      pod.position.y = podH * 0.5;
      pod.castShadow = true;
      const twr = new THREE.Mesh(new THREE.BoxGeometry(lm.w * 0.52, lm.h * 0.65, lm.d * 0.55), mat);
      twr.position.set(-lm.w * 0.15, podH + lm.h * 0.325, 0);
      twr.castShadow = true;
      grp.add(pod, twr);
    } else {
      const box = new THREE.Mesh(new THREE.BoxGeometry(lm.w, lm.h, lm.d), mat);
      box.position.y = lm.h * 0.5;
      box.castShadow = true;
      grp.add(box);
    }
    mapGroup.add(grp);
  });

  const floodBlocks = floodSpots.map((sp) => {
    const p = toWorld(sp.lat, sp.lng);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1, 2.6),
      new THREE.MeshStandardMaterial({ color: 0x10b981, transparent: true, opacity: 0.72, roughness: 0.25 })
    );
    mesh.position.set(p.x, 0.35, p.z);
    mapGroup.add(mesh);
    return { sp, mesh };
  });

  const rainCount = 900;
  const rainPos = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (Math.random() - 0.5) * worldW;
    rainPos[i * 3 + 1] = Math.random() * 60;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * worldD;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.PointsMaterial({ color: 0x0284c7, size: 0.55, transparent: true, opacity: 0.6 });
  const rainPoints = new THREE.Points(rainGeo, rainMat);
  scene.add(rainPoints);

  camera.position.set(0, 92, 118);
  controls.target.set(0, 0, 0);
  controls.update();

  const viewerObj = { container, scene, camera, renderer, controls };
  viewers.login = viewerObj;

  let simClock = 0;
  function loop() {
    requestAnimationFrame(loop);
    simClock += 0.015;
    const rainMm = 25 + Math.sin(simClock) * 20;

    floodBlocks.forEach(({ sp, mesh }) => {
      const depth = Math.max(0, Math.round(rainMm * sp.sens * 0.38));
      const col = depth < 10 ? 0x10b981 : depth <= 20 ? 0x0ea5e9 : depth <= 40 ? 0xf59e0b : 0xef4444;
      const hScale = Math.max(0.4, (depth / 65) * 9.0);
      mesh.scale.y = hScale;
      mesh.position.y = hScale * 0.5 + 0.1;
      mesh.material.color.setHex(col);
    });

    const pArr = rainGeo.attributes.position.array;
    for (let i = 0; i < rainCount; i++) {
      pArr[i * 3 + 1] -= 0.9;
      if (pArr[i * 3 + 1] < 0) pArr[i * 3 + 1] = 60;
    }
    rainGeo.attributes.position.needsUpdate = true;

    controls.update();
    renderer.render(scene, camera);
  }
  loop();
}

function updateAll3DViewers() {
  const selected = state.sensors.find(x => x.id === state.selectedSensorId) || state.sensors[0];

  Object.entries(viewers).forEach(([key, v]) => {
    if (!v) return;
    if (v.beaconMeshes) {
      state.sensors.forEach(s => {
        const mesh = v.beaconMeshes[s.id];
        if (mesh) {
          const st = getStatusInfo(s);
          mesh.material.color.set(st.color);
          mesh.material.emissive.set(st.color);
          mesh.scale.setScalar(s.id === state.selectedSensorId ? 1.32 : 1.0);
        }
      });
    }

    if (v.floodZoneMeshes) {
      v.floodZoneMeshes.forEach(z => { z.visible = showFloodZonesOnMap; });
    }

    if ((key === 'cutaway' || key === 'hero') && v.waterMeshes && v.waterMeshes[0] && selected) {
      const hMeters = Math.max(0.2, (selected.waterLevel / 280) * 1.65);
      v.waterMeshes[0].scale.y = hMeters;
      v.waterMeshes[0].position.y = 0.32 + hMeters / 2;
    }
  });
}

/**
 * =========================================================================
 * WARGA VIEW LOGIC
 * =========================================================================
 */
function switchWargaTab(tab) {
  document.querySelectorAll('.warga-pane').forEach(p => p.classList.add('d-none-view'));
  document.getElementById(`warga-tab-${tab}`).classList.remove('d-none-view');
  document.querySelectorAll('#wargaSidebar .rail-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.wtab === tab));
  toggleRoleSidebar('wargaSidebar', false);

  if (tab === 'beranda') {
    if (!viewers.wargaMini) {
      viewers.wargaMini = createSurabayaThreeScene('wargaMiniMapContainer', { mode: 'riverMap', autoRotate: true });
    }
    setTimeout(() => resizeViewer('wargaMini'), 50);
    renderWargaHome();
  } else if (tab === 'peta') {
    if (!viewers.wargaFull) {
      viewers.wargaFull = createSurabayaThreeScene('wargaFullMapContainer', { mode: 'riverMap' });
    }
    setTimeout(() => resizeViewer('wargaFull'), 50);
    renderWargaMapDetails();
  } else if (tab === 'riwayat') {
    renderWargaHistory();
  }
  lucide.createIcons();
}

function filterWargaQuickSearch(q) {
  renderWargaHome(q.toLowerCase());
}

function renderWargaHome(query = '') {
  const worst = state.sensors.filter(s => s.online).reduce((a, b) => b.waterLevel > a.waterLevel ? b : a, state.sensors[0]);
  const st = getStatusInfo(worst);
  const pred3h = getPredictedLevel(worst, 3);
  const banner = document.getElementById('wargaConditionBanner');
  banner.style.borderLeftColor = st.color;
  document.getElementById('wargaConditionBadge').innerHTML = renderBadge(st.key, st.wargaLabel);

  if (st.key === 'normal') {
    document.getElementById('wargaConditionHeadline').textContent = 'Aliran Sungai Utama Surabaya Terpantau Aman';
    document.getElementById('wargaConditionDesc').textContent = `Tinggi muka air di ${worst.name} (${worst.waterLevel} cm) dalam batas aman. Prediksi +3 jam: ${pred3h} cm.`;
  } else {
    document.getElementById('wargaConditionHeadline').textContent = `Peringatan ${st.wargaLabel}: ${worst.name} (${worst.river})`;
    document.getElementById('wargaConditionDesc').textContent = `TMA mencapai ${worst.waterLevel} cm dengan prediksi +3 jam mencapai ${pred3h} cm. Waspadai genangan di ${worst.location}.`;
  }

  const listEl = document.getElementById('wargaNearbyRowsList');
  if (listEl) {
    listEl.innerHTML = state.sensors.slice(0, 4)
      .filter(s => !query || s.name.toLowerCase().includes(query) || s.river.toLowerCase().includes(query) || s.location.toLowerCase().includes(query))
      .map(s => {
        const ist = getStatusInfo(s);
        const p3 = getPredictedLevel(s, 3);
        return `<div class="clean-activity-row" onclick="selectGlobalSensor('${s.id}'); switchWargaTab('peta');">
          <div class="d-flex align-items-center gap-3">
            <div class="row-circle-icon"><i data-lucide="waves" style="width:18px;height:18px;"></i></div>
            <div>
              <div class="fw-bold small">${s.name} <span class="text-muted fw-normal">(${s.river})</span></div>
              <div class="text-muted" style="font-size: 0.75rem;">${s.location} • Prediksi +3 Jam: <strong>${p3} cm</strong></div>
            </div>
          </div>
          <div class="d-flex align-items-center gap-3">
            ${renderBadge(ist.key, ist.wargaLabel)}
            <span class="mono fw-bold small d-none sm:inline">${s.waterLevel} cm</span>
          </div>
        </div>`;
      }).join('');
  }

  document.getElementById('wargaFloodZoneList').innerHTML = state.sensors.slice(0, 3).map(s => `
    <div class="p-2.5 rounded-3 bg-white">
      <div class="fw-bold small">${s.name}</div>
      <div class="text-muted" style="font-size: 0.74rem;">${s.floodZoneInfo}</div>
    </div>
  `).join('');
  lucide.createIcons();
}

function renderWargaMapDetails() {
  const s = state.sensors.find(x => x.id === state.selectedSensorId) || state.sensors[0];
  const st = getStatusInfo(s);
  const p3 = getPredictedLevel(s, 3);
  document.getElementById('wargaSelectedLocName').textContent = `${s.name} (${s.river})`;
  document.getElementById('wargaSelectedLocAddr').textContent = `${s.location} • ${s.density}`;
  document.getElementById('wargaSelectedLocStatus').innerHTML = renderBadge(st.key, st.wargaLabel);
  document.getElementById('wargaSelectedLocTma').textContent = `${s.waterLevel} cm`;
  document.getElementById('wargaSelectedLocNote').textContent = `Prediksi 3 jam ke depan: ${p3} cm. ${s.floodZoneInfo}`;

  document.getElementById('wargaLocationButtons').innerHTML = state.sensors.map(item => {
    const ist = getStatusInfo(item);
    return `<button class="btn-alv-ghost btn-sm justify-content-between ${item.id === s.id ? 'active' : ''}" onclick="selectGlobalSensor('${item.id}')">
      <span>${item.name}</span>
      <span class="badge-dot" style="background:${ist.color};"></span>
    </button>`;
  }).join('');
}

function toggleWargaMapViewMode(mode) {
  const v = viewers.wargaFull;
  if (!v) return;
  v.camera.position.set(0, mode === '2d' ? 24 : 16.5, mode === '2d' ? 0.01 : 17.5);
  v.controls.update();
}

function toggleCrowdedWarningHint(val) {
  const isCrowded = val.includes('Ramai') || val.includes('Padat');
  document.getElementById('crowdedAreaAlertNote').classList.toggle('d-none', !isCrowded);
}

function goToWargaStep(step) {
  if (step === 2) {
    const loc = document.getElementById('wRepLocation').value;
    if (!loc) {
      notifyToast('Pilih Lokasi Banjir', 'Silakan pilih kawasan atau jalan yang terdampak banjir.');
      return;
    }
  }
  [1, 2, 3].forEach(n => {
    document.getElementById(`wargaReportStep${n}`).classList.toggle('d-none-view', n !== step);
    document.getElementById(`wStepPill${n}`).classList.toggle('active', n <= step);
  });
  lucide.createIcons();
}

let wargaTempPhoto = '';
function handleWargaPhotoPreview(e) {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = ev => {
    wargaTempPhoto = ev.target.result;
    document.getElementById('wRepPhotoImg').src = wargaTempPhoto;
    document.getElementById('wRepPhotoBox').classList.remove('d-none');
  };
  r.readAsDataURL(f);
}

function submitWargaReport(e) {
  e.preventDefault();
  const desc = document.getElementById('wRepDesc').value.trim();
  if (!desc) {
    notifyToast('Keterangan Kosong', 'Harap tuliskan keterangan singkat kondisi banjir.');
    return;
  }
  const session = getActiveSession();
  const loc = document.getElementById('wRepLocation').value;
  const density = document.getElementById('wRepDensity').value;
  const isCrowded = density.includes('Ramai') || density.includes('Padat');
  lastSubmittedReportLocation = loc;

  state.reports.unshift({
    id: 'BJR-' + Math.floor(305 + Math.random() * 600),
    reporter: session ? session.name : 'Warga Surabaya',
    location: loc,
    density,
    isCrowded,
    category: document.getElementById('wRepCategory').value,
    desc,
    status: 'Baru',
    time: 'Baru saja',
    photo: wargaTempPhoto
  });
  persistState();

  document.getElementById('btnStep3CallDamkar').classList.toggle('d-none', !isCrowded);
  document.getElementById('wargaStep3Subtext').textContent = isCrowded
    ? `Lokasi "${loc}" terdeteksi sebagai ${density}. Anda dapat langsung memanggil Damkar 112.`
    : 'Data titik genangan telah masuk ke Command Center Surabaya.';

  goToWargaStep(3);
  notifyToast('Laporan Banjir Terkirim', `Titik banjir di ${loc} telah dipublikasikan.`);
}

function resetWargaReportWizard() {
  document.getElementById('wargaGuidedReportForm').reset();
  document.getElementById('wRepPhotoBox').classList.add('d-none');
  wargaTempPhoto = '';
  goToWargaStep(1);
}

function renderWargaHistory() {
  document.getElementById('wargaHistoryList').innerHTML = state.reports.map(r => `
    <div class="clean-activity-row border px-3">
      <div class="d-flex align-items-center gap-3">
        <div class="row-circle-icon"><i data-lucide="waves" style="width:17px;height:17px;"></i></div>
        <div>
          <div class="fw-bold small"><span class="mono" style="color:var(--teal-primary);">${r.id}</span> • ${r.location}</div>
          <div class="text-muted" style="font-size: 0.77rem;">${r.category} • <strong>${r.density}</strong></div>
          <div class="text-muted" style="font-size: 0.75rem;">${r.desc}</div>
        </div>
      </div>
      <div class="text-end d-flex flex-column align-items-end gap-1">
        ${renderBadge(r.status === 'Selesai' ? 'normal' : r.status === 'Damkar Meluncur' ? 'bahaya' : 'waspada', r.status)}
        ${r.isCrowded && r.status !== 'Damkar Meluncur' ? `<button class="btn-alv-damkar btn-sm py-0.5 px-2.5" style="font-size:0.72rem;" onclick="event.stopPropagation(); openDamkarModal('${r.location}', '${r.category} (${r.density})')">Panggil Damkar 112</button>` : ''}
      </div>
    </div>
  `).join('');
  lucide.createIcons();
}

/**
 * =========================================================================
 * ADMIN CONTROL CENTER & REFERENCE BAR CHART LOGIC
 * =========================================================================
 */
let overviewTrendChart = null;
let floodHydroChart = null;

const ADMIN_TITLES = {
  overview: 'Monitoring Sungai Surabaya',
  map3d: 'Peta 3D & Daerah Rawan Banjir',
  flood: 'Prediksi Banjir & Simulator',
  drainage: '3D Simulasi Pintu Air',
  sensor: 'Pos Pantau Sungai & Ambang',
  laporan: 'Laporan Banjir & Damkar 112',
  petugas: 'Tim Lapangan & Rescue',
  pengaturan: 'Pengaturan Sistem'
};

function switchAdminTab(tab) {
  document.querySelectorAll('.admin-pane').forEach(p => p.classList.add('d-none-view'));
  document.getElementById(`admin-tab-${tab}`).classList.remove('d-none-view');
  document.querySelectorAll('#adminSidebar .rail-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.atab === tab));
  if (document.getElementById('adminHeaderTitle')) {
    document.getElementById('adminHeaderTitle').textContent = ADMIN_TITLES[tab] || 'Monitoring Sungai Surabaya';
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
  } else if (tab === 'sensor') {
    renderAdminSensorTable();
  } else if (tab === 'laporan') {
    renderAdminReportsTable();
  }
  lucide.createIcons();
}

function handleAdminTopSearch(val) {
  const q = val.trim().toLowerCase();
  if (!q) return;
  const match = state.sensors.find(s => s.name.toLowerCase().includes(q) || s.river.toLowerCase().includes(q) || s.location.toLowerCase().includes(q));
  if (match) selectGlobalSensor(match.id);
}

function downloadTelemetrySummary() {
  notifyToast('Mengunduh Laporan TMA', 'Rekap ketinggian sungai Surabaya & prediksi banjir 6 jam siap.');
}

function initOverviewChart() {
  if (overviewTrendChart) return;
  const ctx = document.getElementById('adminOverviewTrendChart').getContext('2d');
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'];
  overviewTrendChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'TMA Sungai (cm)',
        data: state.sensors[0].history,
        backgroundColor: labels.map((_, i) => i === 8 ? '#F6D465' : '#DFF1F6'),
        borderRadius: 8,
        borderSkipped: false,
        barPercentage: 0.56
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#FFFFFF',
          titleColor: '#249EA0',
          bodyColor: '#74817C',
          borderColor: '#EAF2F4',
          borderWidth: 1,
          padding: 10,
          displayColors: false,
          callbacks: {
            title: items => `${items[0].raw} cm`,
            label: () => 'Tinggi Muka Air Sungai'
          }
        }
      },
      scales: {
        y: {
          min: 50,
          max: 280,
          grid: { color: '#F1F7F8' },
          border: { display: false },
          ticks: { color: '#8A999B', font: { size: 11 }, callback: v => `${v} cm` }
        },
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: '#8A999B', font: { size: 11 } }
        }
      }
    }
  });
}

function initFloodHydroChart() {
  if (floodHydroChart) return;
  const ctx = document.getElementById('floodMainHydrograph').getContext('2d');
  floodHydroChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['-6j', '-5j', '-4j', '-3j', '-2j', '-1j', 'Kini', '+1j', '+2j', '+3j', '+4j', '+5j', '+6j'],
      datasets: [{
        label: 'TMA & Prediksi (cm)',
        data: [],
        backgroundColor: [],
        borderRadius: 8,
        barPercentage: 0.58
      }]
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

function selectGlobalSensor(sensorId) {
  state.selectedSensorId = sensorId;
  const sel1 = document.getElementById('adminSimSensorSelect');
  const sel2 = document.getElementById('cutawayChannelSelect');
  if (sel1) sel1.value = sensorId;
  if (sel2) sel2.value = sensorId;

  const drawer = document.getElementById('fullMapDetailDrawer');
  if (drawer) drawer.classList.remove('d-none');

  syncAdminViews();
  renderWargaMapDetails();
  updateAll3DViewers();
}

function syncAdminViews() {
  persistState();
  const selected = state.sensors.find(x => x.id === state.selectedSensorId) || state.sensors[0];
  const st = getStatusInfo(selected);
  const pred3h = getPredictedLevel(selected, 3);
  const pred6h = getPredictedLevel(selected, 6);

  const opts = state.sensors.map(s => `<option value="${s.id}" ${s.id === state.selectedSensorId ? 'selected' : ''}>${s.name} (${s.river})</option>`).join('');
  if (document.getElementById('adminSimSensorSelect')) document.getElementById('adminSimSensorSelect').innerHTML = opts;
  if (document.getElementById('cutawayChannelSelect')) document.getElementById('cutawayChannelSelect').innerHTML = opts;

  document.getElementById('ovActiveSummary').textContent = `${state.sensors.length} Pos Sungai Aktif`;

  const worst = state.sensors.reduce((a, b) => b.waterLevel > a.waterLevel ? b : a, state.sensors[0]);
  const worstSt = getStatusInfo(worst);
  const worstPred3 = getPredictedLevel(worst, 3);
  document.getElementById('ovWorstStatusBadge').innerHTML = renderBadge(worstSt.key, worstSt.label);
  document.getElementById('adminFloodDot').classList.toggle('d-none', worstSt.key === 'normal');

  document.getElementById('ovForecastCardTitle').textContent = worstSt.key === 'normal' ? 'Prediksi Aman!' : `Waspada ${worst.name}!`;
  document.getElementById('ovForecastCardDesc').textContent = `TMA ${worst.name} saat ini ${worst.waterLevel} cm. Prediksi +3 jam mencapai ${worstPred3} cm (${worst.density}).`;

  document.getElementById('overviewMapQuickPills').innerHTML = state.sensors.slice(0, 4).map(s => {
    const ist = getStatusInfo(s);
    return `<button class="btn-alv-ghost btn-sm py-0.5 px-2 ${s.id === state.selectedSensorId ? 'active' : ''}" onclick="selectGlobalSensor('${s.id}')">
      <span class="badge-dot" style="background:${ist.color};"></span> ${s.label}
    </button>`;
  }).join('');

  document.getElementById('ovSensorStatusList').innerHTML = state.sensors.slice(0, 3).map(s => {
    const ist = getStatusInfo(s);
    const p3 = getPredictedLevel(s, 3);
    return `<div class="clean-activity-row" onclick="selectGlobalSensor('${s.id}')">
      <div class="d-flex align-items-center gap-3">
        <div class="row-circle-icon"><i data-lucide="waves" style="width:18px;height:18px;"></i></div>
        <div>
          <div class="fw-bold small">${s.name} <span class="text-muted fw-normal">• ${s.river}</span></div>
          <div class="text-muted" style="font-size: 0.74rem;">${s.density} • Prediksi +3 Jam: <strong>${p3} cm</strong></div>
        </div>
      </div>
      <div class="d-flex align-items-center gap-2.5">
        ${renderBadge(ist.key, ist.label)}
        <span class="mono fw-bold small">${s.waterLevel} cm</span>
        ${(ist.key === 'siaga' || ist.key === 'bahaya') && s.isCrowded ? `<button class="btn-alv-damkar btn-sm py-0.5 px-2" style="font-size:0.7rem;" onclick="event.stopPropagation(); openDamkarModal('${s.name}', 'TMA ${s.waterLevel} cm (${ist.label}) di ${s.density}')">112</button>` : ''}
      </div>
    </div>`;
  }).join('');

  document.getElementById('ovSelectedChartName').textContent = `${selected.name} (${selected.waterLevel} cm)`;
  if (overviewTrendChart) {
    overviewTrendChart.data.datasets[0].data = [...selected.history];
    overviewTrendChart.update('none');
  }

  document.getElementById('fmDrawerCode').textContent = selected.id;
  document.getElementById('fmDrawerName').textContent = `${selected.name} (${selected.river})`;
  document.getElementById('fmDrawerLoc').textContent = selected.location;
  document.getElementById('fmDrawerDensity').textContent = selected.density;
  document.getElementById('fmDrawerLevel').textContent = `${selected.waterLevel} cm`;
  document.getElementById('fmDrawerForecast').textContent = `Prediksi +3 Jam: ${pred3h} cm • +6 Jam: ${pred6h} cm`;
  document.getElementById('fmDrawerStatus').innerHTML = renderBadge(st.key, st.label);
  document.getElementById('fmDrawerFloodHistory').innerHTML = `<strong>Daerah Sering Banjir:</strong> ${selected.floodZoneInfo}`;

  document.getElementById('floodChartSensorSubtitle').textContent = `Menampilkan ${selected.name} (${selected.river}) • Batas tanggul: 280 cm`;
  document.getElementById('floodRateVal').textContent = `${selected.rate >= 0 ? '+' : ''}${selected.rate.toFixed(1)} cm/jam`;
  document.getElementById('floodPred3hVal').textContent = `${pred3h} cm`;
  document.getElementById('floodPred6hVal').textContent = `${pred6h} cm`;
  document.getElementById('floodGaugeText').textContent = `${selected.waterLevel}cm`;
  const fillEl = document.getElementById('floodGaugeFill');
  fillEl.style.height = `${Math.min(100, (selected.waterLevel / 280) * 100)}%`;
  fillEl.style.backgroundColor = st.color;

  document.getElementById('adminSimSlider').value = selected.waterLevel;
  document.getElementById('adminSimSliderLabel').textContent = `${selected.waterLevel} cm`;

  const fBanner = document.getElementById('floodStatusBanner');
  fBanner.style.borderLeftColor = st.color;
  document.getElementById('floodBannerPill').innerHTML = renderBadge(st.key, st.label.toUpperCase());
  document.getElementById('floodBannerHeadline').textContent = pred6h >= state.thresholds.siaga
    ? `PREDIKSI BANJIR: ${selected.name} diprediksi mencapai ${pred6h} cm dalam 6 jam!`
    : `Elevasi ${selected.name} Dalam Batas Terkendali`;
  document.getElementById('floodBannerDetail').textContent = selected.floodZoneInfo;

  const predGrid = document.getElementById('floodHourlyPredictionGrid');
  if (predGrid) {
    predGrid.innerHTML = [1, 2, 3, 4, 5, 6].map(hr => {
      const val = getPredictedLevel(selected, hr);
      const pSt = getStatusInfo({ ...selected, waterLevel: val });
      return `<div class="col-4 col-md-2">
        <div class="p-2 rounded-3 text-center" style="background: var(--bg-canvas); border: 1px solid var(--line-hairline);">
          <div class="small text-muted" style="font-size: 0.72rem;">+${hr} Jam</div>
          <div class="mono fw-bold" style="color: ${pSt.color};">${val} cm</div>
          <div style="font-size: 0.68rem; font-weight: 700; color: ${pSt.color};">${pSt.label}</div>
        </div>
      </div>`;
    }).join('');
  }

  if (floodHydroChart) {
    const past = selected.history.slice(-6);
    const future = [1, 2, 3, 4, 5, 6].map(h => getPredictedLevel(selected, h));
    const combined = [...past, selected.waterLevel, ...future];
    floodHydroChart.data.datasets[0].data = combined;
    floodHydroChart.data.datasets[0].backgroundColor = combined.map((_, idx) =>
      idx === 6 ? st.color : idx > 6 ? '#F6D465' : '#DFF1F6'
    );
    floodHydroChart.update('none');
  }

  document.getElementById('cutawaySpecTitle').textContent = `${selected.name} — Simulasi ${selected.dim}`;
  document.getElementById('cutawayElevReadout').textContent = `${selected.waterLevel} cm`;
  document.getElementById('specSegCode').textContent = selected.id;
  document.getElementById('specSegType').textContent = selected.river;
  document.getElementById('specSegDim').textContent = selected.dim;
  document.getElementById('specSegSediment').textContent = selected.density;
  document.getElementById('specThreshWaspada').textContent = `${state.thresholds.waspada} cm`;
  document.getElementById('specThreshSiaga').textContent = `${state.thresholds.siaga} cm`;
  document.getElementById('specThreshBahaya').textContent = `${state.thresholds.bahaya} cm`;

  document.getElementById('adminReportCountBadge').textContent = state.reports.filter(r => r.status !== 'Selesai').length;
  updateAll3DViewers();
  lucide.createIcons();
}

function setOverviewMapMode(mode) {
  const v = viewers.adminOverview;
  if (!v) return;
  document.getElementById('ovBtn3D').classList.toggle('active', mode === '3d');
  document.getElementById('ovBtn2D').classList.toggle('active', mode === '2d');
  v.camera.position.set(0, mode === '2d' ? 24 : 16.5, mode === '2d' ? 0.01 : 17.5);
  v.controls.update();
}

function setFullMapMode(mode) {
  const v = viewers.adminFull;
  if (!v) return;
  document.getElementById('fullMapBtn3D').classList.toggle('active', mode === '3d');
  document.getElementById('fullMapBtn2D').classList.toggle('active', mode === '2d');
  v.camera.position.set(0, mode === '2d' ? 25 : 16.5, mode === '2d' ? 0.01 : 17.5);
  v.controls.update();
}

function toggleFloodProneLayer() {
  showFloodZonesOnMap = !showFloodZonesOnMap;
  document.getElementById('btnToggleFloodZones').classList.toggle('active', showFloodZonesOnMap);
  updateAll3DViewers();
}

function filterFullMapMarkers(filter) {
  const v = viewers.adminFull;
  if (!v) return;
  state.sensors.forEach(s => {
    const mesh = v.beaconMeshes[s.id];
    if (!mesh) return;
    const st = getStatusInfo(s);
    if (filter === 'all') mesh.visible = true;
    else if (filter === 'normal') mesh.visible = st.key === 'normal';
    else if (filter === 'crowded') mesh.visible = s.isCrowded;
    else mesh.visible = ['waspada', 'siaga', 'bahaya'].includes(st.key);
  });
}

function controlFullMap(act) {
  const v = viewers.adminFull;
  if (!v) return;
  if (act === 'zoomIn') v.camera.position.multiplyScalar(0.86);
  else if (act === 'zoomOut') v.camera.position.multiplyScalar(1.15);
  else if (act === 'rotate') v.camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.35);
  else if (act === 'reset') setFullMapMode('3d');
  v.controls.update();
}

function setWaterLevelManual(val) {
  const s = state.sensors.find(x => x.id === state.selectedSensorId);
  if (!s) return;
  const prevSt = getStatusInfo(s);
  const num = Math.max(60, Math.min(280, Math.round(Number(val))));
  s.rate = Number(((num - s.waterLevel) * 0.6).toFixed(1));
  s.waterLevel = num;
  s.history.push(num);
  if (s.history.length > 14) s.history.shift();
  const newSt = getStatusInfo(s);

  if ((newSt.key === 'siaga' || newSt.key === 'bahaya') && prevSt.key !== newSt.key && s.isCrowded) {
    notifyToast(
      `PERINGATAN ${newSt.label.toUpperCase()} — ${s.name}`,
      `TMA ${num} cm di ${s.density}. Disarankan segera panggil Damkar 112!`,
      true
    );
  }
  syncAdminViews();
}

function startFloodSimulation() {
  if (floodSimTimer) return;
  document.getElementById('btnAdminSimStart').disabled = true;
  document.getElementById('btnAdminSimStop').disabled = false;
  notifyToast('Simulasi Sungai Aktif', 'Memantau kenaikan TMA & proyeksi banjir Surabaya.');

  floodSimTimer = setInterval(() => {
    const s = state.sensors.find(x => x.id === state.selectedSensorId);
    if (!s) return;
    const step = parseFloat(document.getElementById('adminSimSpeed').value);
    const dir = document.getElementById('adminSimScenario').value === 'drain' ? -1 : 1;
    const next = Math.max(65, Math.min(276, s.waterLevel + step * dir));
    setWaterLevelManual(next);
    if (next >= 275 || next <= 66) stopFloodSimulation();
  }, 1300);
}

function stopFloodSimulation() {
  if (floodSimTimer) { clearInterval(floodSimTimer); floodSimTimer = null; }
  if (document.getElementById('btnAdminSimStart')) document.getElementById('btnAdminSimStart').disabled = false;
  if (document.getElementById('btnAdminSimStop')) document.getElementById('btnAdminSimStop').disabled = true;
}

function resetSensorsNormal() {
  stopFloodSimulation();
  const base = [145, 162, 150, 148, 152, 138];
  state.sensors.forEach((s, i) => {
    s.waterLevel = base[i] || 145;
    s.rate = 1.0;
    s.history = Array(14).fill(s.waterLevel);
  });
  syncAdminViews();
  notifyToast('Reset Berhasil', 'Seluruh sungai Surabaya kembali ke tinggi muka air normal.');
}

function toggleCutawayConcreteCover() {
  const v = viewers.cutaway;
  if (!v) return;
  v.coverOpen = !v.coverOpen;
  document.getElementById('btnCutawayCoverToggle').textContent = v.coverOpen ? 'Turunkan Daun Pintu Air' : 'Angkat Daun Pintu Air';
}

function stepCutawayWater(delta) {
  const s = state.sensors.find(x => x.id === state.selectedSensorId);
  if (s) setWaterLevelManual(s.waterLevel + delta);
}

function renderAdminSensorTable() {
  const q = (document.getElementById('sensorTableSearch')?.value || '').toLowerCase();
  document.getElementById('cfgWaspada').value = state.thresholds.waspada;
  document.getElementById('cfgSiaga').value = state.thresholds.siaga;
  document.getElementById('cfgBahaya').value = state.thresholds.bahaya;

  document.getElementById('adminSensorTableBody').innerHTML = state.sensors
    .filter(s => s.name.toLowerCase().includes(q) || s.river.toLowerCase().includes(q) || s.location.toLowerCase().includes(q))
    .map(s => {
      const st = getStatusInfo(s);
      const p3 = getPredictedLevel(s, 3);
      return `<tr>
        <td><div class="fw-bold">${s.name}</div><div class="small text-muted">${s.river}</div></td>
        <td><div class="small fw-semibold">${s.density}</div><div class="small text-muted">${s.floodZoneInfo}</div></td>
        <td><span class="mono fw-bold">${s.waterLevel} cm</span><div class="small text-muted">+3j: ${p3} cm</div></td>
        <td>${renderBadge(st.key, st.label)}</td>
        <td>
          <button class="btn-alv-damkar btn-sm py-1 px-2.5" onclick="openDamkarModal('${s.name}', 'TMA ${s.waterLevel} cm (${st.label}) • ${s.density}')">
            Damkar 112
          </button>
        </td>
      </tr>`;
    }).join('');
}

function applyThresholdSettings() {
  const w = Number(document.getElementById('cfgWaspada').value);
  const sg = Number(document.getElementById('cfgSiaga').value);
  const bh = Number(document.getElementById('cfgBahaya').value);
  if (w >= sg || sg >= bh) {
    notifyToast('Ambang Tidak Valid', 'Pastikan Waspada < Siaga < Bahaya.');
    return;
  }
  state.thresholds = { waspada: w, siaga: sg, bahaya: bh };
  syncAdminViews();
  renderAdminSensorTable();
  notifyToast('Ambang TMA Diperbarui', `Waspada ${w}cm • Siaga ${sg}cm • Bahaya ${bh}cm`);
}

function renderAdminReportsTable() {
  const f = document.getElementById('adminReportFilter')?.value || 'all';
  document.getElementById('adminReportsTableBody').innerHTML = state.reports
    .filter(r => f === 'all' || r.status === f)
    .map(r => `<tr>
      <td class="mono fw-bold">${r.id}</td>
      <td>
        <div class="fw-semibold">${r.location}</div>
        <div class="small text-muted">${r.density} • ${r.time}</div>
      </td>
      <td><div class="fw-semibold small">${r.category}</div><div class="small text-muted">${r.desc}</div></td>
      <td>${renderBadge(r.status === 'Selesai' ? 'normal' : r.status === 'Damkar Meluncur' ? 'bahaya' : 'waspada', r.status)}</td>
      <td>
        <div class="d-flex flex-wrap gap-1">
          <button class="btn-alv-damkar btn-sm py-1 px-2.5" onclick="openDamkarModal('${r.location}', '${r.category} (${r.density})')">Panggil 112</button>
          <button class="btn-alv-primary btn-sm py-1 px-2.5" onclick="changeAdminReportStatus('${r.id}', 'Selesai')">Selesai</button>
        </div>
      </td>
    </tr>`).join('');

  const logEl = document.getElementById('adminDamkarDispatchLogList');
  if (logEl) {
    logEl.innerHTML = state.damkarDispatches.map(d => `
      <div class="clean-activity-row border px-3">
        <div class="d-flex align-items-center gap-3">
          <div class="row-circle-icon" style="background:#FDE5E5;color:#D94343;"><i data-lucide="siren" style="width:18px;height:18px;"></i></div>
          <div>
            <div class="fw-bold small"><span class="mono">${d.id}</span> • ${d.location}</div>
            <div class="text-muted" style="font-size: 0.76rem;">Pelapor: <strong>${d.reporter || 'Command Center'}</strong> (${d.phone || '-'}) • ${d.rayon} — ${d.unit}</div>
            ${d.notes ? `<div class="text-muted" style="font-size: 0.74rem;">Catatan: ${d.notes}</div>` : ''}
          </div>
        </div>
        <div class="text-end">
          ${renderBadge('bahaya', d.status)}
          <div class="text-muted mt-1" style="font-size: 0.72rem;">${d.time}</div>
        </div>
      </div>
    `).join('');
  }
  lucide.createIcons();
}

function changeAdminReportStatus(id, status) {
  const r = state.reports.find(x => x.id === id);
  if (r) r.status = status;
  syncAdminViews();
  renderAdminReportsTable();
  notifyToast('Status Diperbarui', `Laporan ${id} diubah menjadi ${status}.`);
}

function assignNewOfficerTask(e) {
  e.preventDefault();
  state.officerTasks.unshift({
    id: 'TGS-' + Math.floor(10 + Math.random() * 89),
    title: document.getElementById('newTaskTitle').value.trim(),
    location: document.getElementById('newTaskLoc').value.trim(),
    priority: document.getElementById('newTaskPriority').value,
    status: 'Menunggu',
    desc: 'Instruksi langsung dari Command Center 112 Surabaya.'
  });
  e.target.reset();
  persistState();
  document.getElementById('officerTaskCountDisplay').textContent = `${state.officerTasks.length} Tugas`;
  notifyToast('Tugas Terkirim', 'Instruksi lapangan baru telah dikirim ke aplikasi Petugas.');
}

function resetAllDemoStorage() {
  localStorage.removeItem(DATA_KEY);
  state = JSON.parse(JSON.stringify(INITIAL_DATA));
  syncAdminViews();
  notifyToast('Data Direset', 'Seluruh data simulasi sungai Surabaya dikembalikan ke awal.');
}

/**
 * =========================================================================
 * PETUGAS FIELD WORKFLOW LOGIC
 * =========================================================================
 */
function switchPetugasTab(tab) {
  document.querySelectorAll('.petugas-pane').forEach(p => p.classList.add('d-none-view'));
  document.getElementById(`petugas-tab-${tab}`).classList.remove('d-none-view');
  document.querySelectorAll('#petugasSidebar .rail-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.ptab === tab));
  toggleRoleSidebar('petugasSidebar', false);

  if (tab === 'tugas') renderPetugasTasks();
  else if (tab === 'peta') {
    if (!viewers.petugasMap) {
      viewers.petugasMap = createSurabayaThreeScene('petugasMapViewport', { mode: 'riverMap' });
    }
    setTimeout(() => resizeViewer('petugasMap'), 50);
  } else if (tab === 'riwayat') {
    renderPetugasCompleted();
  }
  lucide.createIcons();
}

function renderPetugasTasks() {
  document.getElementById('petugasPendingBadge').textContent = `${state.officerTasks.length} Tugas`;
  document.getElementById('petugasTaskQueueList').innerHTML = state.officerTasks.length === 0
    ? `<div class="surface-flat p-4 text-center text-muted">Semua tugas pintu air dan penanganan hari ini telah selesai.</div>`
    : state.officerTasks.map(t => `
      <div class="surface-flat p-4">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
          <div>
            <span class="mono small fw-bold" style="color: var(--teal-primary);">${t.id}</span>
            <h5 class="fw-bold mb-0 mt-0.5">${t.title}</h5>
            <div class="small text-muted">${t.location}</div>
          </div>
          ${t.priority === 'Tinggi' ? renderBadge('siaga', 'Prioritas Tinggi') : renderBadge('normal', 'Rutin')}
        </div>
        <p class="small text-muted mb-3">${t.desc}</p>
        <div class="d-flex flex-wrap gap-2">
          <button class="btn-alv-primary" onclick="startOfficerInspection('${t.id}')">
            Tangani Sekarang →
          </button>
          <button class="btn-alv-damkar btn-sm" onclick="openDamkarModal('${t.location}', 'Petugas meminta bantuan unit DPKP 112.')">
            Minta Bantuan 112
          </button>
        </div>
      </div>
    `).join('');
}

function startOfficerInspection(taskId) {
  activeTaskIdForInspection = taskId;
  const task = state.officerTasks.find(t => t.id === taskId) || state.officerTasks[0];
  if (task) {
    document.getElementById('activeInspectTaskTitle').textContent = task.title;
    document.getElementById('activeInspectTaskLoc').textContent = task.location;
  }
  switchPetugasTab('pemeriksaan');
}

function previewOfficerPhoto(e, imgId) {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = ev => {
    const img = document.getElementById(imgId);
    img.src = ev.target.result;
    img.classList.remove('d-none');
  };
  r.readAsDataURL(f);
}

function completePetugasInspection(e) {
  e.preventDefault();
  const idx = state.officerTasks.findIndex(t => t.id === activeTaskIdForInspection);
  const task = idx >= 0 ? state.officerTasks.splice(idx, 1)[0] : { id: 'TGS-INS', title: 'Penanganan Pintu Air', location: 'Surabaya' };

  state.completedInspections.unshift({
    id: task.id,
    title: task.title,
    location: task.location,
    trash: document.getElementById('inspTrashCondition').value,
    larvae: document.getElementById('inspLarvaeCondition').value,
    time: 'Baru saja',
    note: document.getElementById('inspNotes').value.trim() || 'Penanganan selesai dengan baik.'
  });

  e.target.reset();
  document.getElementById('inspBeforeImg').classList.add('d-none');
  document.getElementById('inspAfterImg').classList.add('d-none');
  persistState();

  notifyToast('Tugas Selesai', 'Laporan penanganan lapangan telah terkirim ke Command Center.');
  switchPetugasTab('riwayat');
}

function renderPetugasCompleted() {
  document.getElementById('petugasCompletedList').innerHTML = state.completedInspections.map(item => `
    <div class="clean-activity-row border px-3">
      <div class="d-flex align-items-center gap-3">
        <div class="row-circle-icon"><i data-lucide="check" style="width:17px;height:17px;"></i></div>
        <div>
          <div class="fw-bold small">${item.title}</div>
          <div class="text-muted" style="font-size: 0.76rem;">${item.location} • ${item.trash} • ${item.larvae}</div>
        </div>
      </div>
      <div class="text-end">
        ${renderBadge('normal', 'Selesai')}
        <div class="text-muted mt-1" style="font-size: 0.72rem;">${item.time}</div>
      </div>
    </div>
  `).join('');
  lucide.createIcons();
}

/**
 * =========================================================================
 * BOOTSTRAP INITIALIZATION
 * =========================================================================
 */
window.addEventListener('resize', () => {
  Object.keys(viewers).forEach(k => resizeViewer(k));
});

window.onload = function() {
  lucide.createIcons();
  const existingSession = getActiveSession();
  if (existingSession) {
    routeToRoleWorkspace(existingSession);
  } else {
    showPublicPage('landing');
  }
};