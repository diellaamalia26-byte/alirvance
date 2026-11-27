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
          location: 'Jl. Raya Wonokromo / Pintu Air Jagir',
          rayon: 'Pos DPKP Rayon IV Wonokromo (ETA 5 Menit)',
          unit: '1 Unit Pompa Portable + Tim Pengurai Kemacetan',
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
      const loc = document.getElementById('damkarTargetLocation').textContent;
      const rayon = document.getElementById('damkarRayonSelect').value;
      const unit = document.getElementById('damkarUnitType').value;

      state.damkarDispatches.unshift({
        id: 'DMK-112-' + Math.floor(10 + Math.random() * 89),
        location: loc,
        rayon,
        unit,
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
      notifyToast('Sinyal Darurat 112 Terkirim!', `${rayon} dengan ${unit} sedang menuju ${loc}.`, true);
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
        // 3D River & Sluice Gate Cutaway (Bendung / Pintu Air Surabaya)
        camera.position.set(6.8, 5.2, 7.6);

        const embankment = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.35, 5.6), new THREE.MeshStandardMaterial({ color: 0xC8DCE0 }));
        embankment.position.y = -0.175;
        scene.add(embankment);

        const concrete = new THREE.MeshStandardMaterial({ color: 0xA8BEC0, roughness: 0.75 });
        const bed = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.32, 3.4), concrete);
        bed.position.y = 0.16;
        scene.add(bed);

        const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.5, 0.35), concrete);
        backWall.position.set(0, 1.4, -1.52);
        scene.add(backWall);

        // Threshold lines on concrete wall (180cm Waspada, 220cm Siaga, 250cm Bahaya)
        [[140, 0x16A36A], [180, 0xE5AD36], [220, 0xEB843A], [250, 0xD94343]].forEach(([cm, col]) => {
          const y = 0.32 + (cm / 280) * 2.2;
          const strip = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.045, 0.04), new THREE.MeshBasicMaterial({ color: col }));
          strip.position.set(0, y, -1.33);
          scene.add(strip);
        });

        // Overhead Bridge + Sluice Gate (Daun Pintu Air)
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.25, 3.6), new THREE.MeshStandardMaterial({ color: 0x123B35 }));
        bridge.position.set(0, 2.75, 0);
        scene.add(bridge);

        const sensorBox = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, 0.55), new THREE.MeshStandardMaterial({ color: 0x249EA0 }));
        sensorBox.position.set(-1.5, 2.65, 0);
        scene.add(sensorBox);

        const beam = new THREE.Mesh(
          new THREE.ConeGeometry(0.45, 1.3, 24, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x37A9D6, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
        );
        beam.position.set(-1.5, 1.85, 0);
        scene.add(beam);

        gateGroup = new THREE.Group();
        const gatePlate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.1, 3.0), new THREE.MeshStandardMaterial({ color: 0x249EA0, metalness: 0.4, roughness: 0.4 }));
        gatePlate.position.set(0, 1.4, 0);
        gateGroup.add(gatePlate);
        scene.add(gateGroup);

        // Animated River Water Volume
        const water = new THREE.Mesh(
          new THREE.BoxGeometry(7.1, 1.0, 3.0),
          new THREE.MeshStandardMaterial({ color: 0x37A9D6, transparent: true, opacity: 0.85, roughness: 0.2 })
        );
        water.position.set(0, 0.85, 0.14);
        scene.add(water);
        waterMeshes.push(water);

        for (let i = -2; i <= 2; i++) {
          const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 4), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
          arrow.rotation.z = -Math.PI / 2;
          arrow.position.set(i * 1.25, 1.35, 0.15);
          scene.add(arrow);
          flowArrows.push(arrow);
        }
      } else {
        // 3D Surabaya River Network & Historical Flood-Prone Zones
        camera.position.set(0, 16.5, 17.5);

        const cityBase = new THREE.Mesh(new THREE.BoxGeometry(22, 0.45, 18), new THREE.MeshStandardMaterial({ color: 0xD5EAEF }));
        cityBase.position.y = -0.225;
        scene.add(cityBase);

        // River Channels (Kali Surabaya -> Kali Wonokromo & Kali Mas)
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

        // City Building Clusters (Representing Crowded Surabaya Districts)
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

        // Historical Flood-Prone Zone Overlays ("Daerah Sering Banjir")
        const floodProneCoords = [
          [-5.2, -1.8, 2.6, '#EB843A'], // Gunungsari / Ketintang
          [-0.6, 1.6, 2.9, '#D94343'],  // Wonokromo / Jagir (High frequency)
          [1.8, -2.5, 2.4, '#E5AD36'],  // Gubeng / Kertajaya
          [-7.0, 3.5, 2.4, '#EB843A'],  // Kedurus / Karangpilang
          [2.2, -5.4, 2.3, '#E5AD36']   // Petekan / Krembangan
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

        // 6 Interactive River Station Beacons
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
          const targetY = viewerObj.coverOpen ? 1.35 : 0;
          viewerObj.gateGroup.position.y += (targetY - viewerObj.gateGroup.position.y) * 0.1;
        }

        if (viewerObj.flowArrows.length > 0) {
          const s = state.sensors.find(x => x.id === state.selectedSensorId) || state.sensors[0];
          const topY = 0.32 + (s.waterLevel / 280) * 2.2;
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
      if (!viewers.login) {
        viewers.login = createSurabayaThreeScene('login3dContainer', { mode: 'riverMap', bg: '#249EA0', autoRotate: true });
      }
    }

    function updateAll3DViewers() {
      const selected = state.sensors.find(x => x.id === state.selectedSensorId) || state.sensors[0];

      Object.entries(viewers).forEach(([key, v]) => {
        if (!v) return;
        state.sensors.forEach(s => {
          const mesh = v.beaconMeshes[s.id];
          if (mesh) {
            const st = getStatusInfo(s);
            mesh.material.color.set(st.color);
            mesh.material.emissive.set(st.color);
            mesh.scale.setScalar(s.id === state.selectedSensorId ? 1.32 : 1.0);
          }
        });

        if (v.floodZoneMeshes) {
          v.floodZoneMeshes.forEach(z => { z.visible = showFloodZonesOnMap; });
        }

        if (key === 'cutaway' && v.waterMeshes[0] && selected) {
          const hMeters = Math.max(0.2, (selected.waterLevel / 280) * 2.2);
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
      drainage: '3D Penampang Pintu Air',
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

      // Clean Reference-Style Rows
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

      // Full Map Drawer
      document.getElementById('fmDrawerCode').textContent = selected.id;
      document.getElementById('fmDrawerName').textContent = `${selected.name} (${selected.river})`;
      document.getElementById('fmDrawerLoc').textContent = selected.location;
      document.getElementById('fmDrawerDensity').textContent = selected.density;
      document.getElementById('fmDrawerLevel').textContent = `${selected.waterLevel} cm`;
      document.getElementById('fmDrawerForecast').textContent = `Prediksi +3 Jam: ${pred3h} cm • +6 Jam: ${pred6h} cm`;
      document.getElementById('fmDrawerStatus').innerHTML = renderBadge(st.key, st.label);
      document.getElementById('fmDrawerFloodHistory').innerHTML = `<strong>Daerah Sering Banjir:</strong> ${selected.floodZoneInfo}`;

      // Flood Prediction & Simulator UI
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

      // Hourly 1-6h cards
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

      // Cutaway UI
      document.getElementById('cutawaySpecTitle').textContent = `${selected.name} — Penampang ${selected.dim}`;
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
                <div class="text-muted" style="font-size: 0.76rem;">${d.rayon} — ${d.unit}</div>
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
