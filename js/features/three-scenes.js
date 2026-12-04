/**
 * Three.js 3D visualizers: Surabaya river map, sluice-gate cutaway, and login city map.
 */

import {
  LOGIN_MAP_BOUNDS,
  LOGIN_MAP_FLOOD_SPOTS,
  LOGIN_MAP_GREEN_ZONES,
  LOGIN_MAP_LANDMARKS,
  LOGIN_MAP_RIVERS,
  LOGIN_MAP_ROADS
} from '../config/surabaya-map-data.js';
import { on } from '../core/events.js';
import { getStatusInfo, selectGlobalSensor, state, uiFlags } from '../core/state.js';

export const viewers = {};

function buildCutawaySluiceScene(scene, camera) {
  const THREE = window.THREE;
  camera.position.set(7.4, 5.4, 8.2);

  const creamConcrete = new THREE.MeshStandardMaterial({ color: 0xE6DFD1, roughness: 0.85 });
  const creamTrim = new THREE.MeshStandardMaterial({ color: 0xD2C8B6, roughness: 0.8 });
  const terracottaRoof = new THREE.MeshStandardMaterial({ color: 0xD96B43, roughness: 0.7 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x3D464D, metalness: 0.35, roughness: 0.5 });
  const redCrossbar = new THREE.MeshStandardMaterial({ color: 0xB83A3A, roughness: 0.5 });

  const embankment = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 0.35, 6.2),
    new THREE.MeshStandardMaterial({ color: 0xC8DCE0 })
  );
  embankment.position.y = -0.175;
  scene.add(embankment);

  const bed = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.32, 4.4), creamTrim);
  bed.position.y = 0.16;
  scene.add(bed);

  [-2.0, 2.0].forEach((zPos) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.85, 0.42), creamConcrete);
    wall.position.set(0, 1.08, zPos);
    scene.add(wall);
  });

  [-1.85, 1.85].forEach((zPos) => {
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

  [-0.58, 0.58].forEach((zPos) => {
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

  const gateGroup = new THREE.Group();
  [-1.16, 0, 1.16].forEach((zBay) => {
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

  const arrowCoords = [
    [-2.3, -0.9], [-2.3, 0.9],
    [-1.1, 0],
    [1.2, -0.9], [1.2, 0.9],
    [2.4, 0]
  ];
  const flowArrows = arrowCoords.map(([ax, az]) => {
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 3), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
    arrow.rotation.z = -Math.PI / 2;
    arrow.position.set(ax, 1.35, az);
    scene.add(arrow);
    return arrow;
  });

  return { waterMeshes: [water], gateGroup, flowArrows };
}

function buildRiverMapScene(scene, camera, renderer) {
  const THREE = window.THREE;
  camera.position.set(0, 16.5, 17.5);

  const cityBase = new THREE.Mesh(
    new THREE.BoxGeometry(22, 0.45, 18),
    new THREE.MeshStandardMaterial({ color: 0xD5EAEF })
  );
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
  const floodZoneMeshes = floodProneCoords.map(([x, z, radius, col]) => {
    const zone = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 0.08, 28),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.28 })
    );
    zone.position.set(x, 0.05, z);
    scene.add(zone);
    return zone;
  });

  const beaconMeshes = {};
  state.sensors.forEach((s) => {
    const st = getStatusInfo(s);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 1.35),
      new THREE.MeshStandardMaterial({ color: 0x123B35 })
    );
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
  renderer.domElement.addEventListener('pointerdown', (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    ray.setFromCamera(ptr, camera);
    const hits = ray.intersectObjects(Object.values(beaconMeshes));
    if (hits.length > 0 && hits[0].object.userData.sensorId) {
      selectGlobalSensor(hits[0].object.userData.sensorId);
    }
  });

  return { beaconMeshes, floodZoneMeshes };
}

export function createSurabayaThreeScene(containerId, options = { mode: 'riverMap', autoRotate: false }) {
  const THREE = window.THREE;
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

  const extras = options.mode === 'cutaway'
    ? buildCutawaySluiceScene(scene, camera)
    : buildRiverMapScene(scene, camera, renderer);

  const viewerObj = {
    container,
    scene,
    camera,
    renderer,
    controls,
    beaconMeshes: extras.beaconMeshes || {},
    floodZoneMeshes: extras.floodZoneMeshes || [],
    waterMeshes: extras.waterMeshes || [],
    gateGroup: extras.gateGroup || null,
    flowArrows: extras.flowArrows || [],
    coverOpen: false
  };

  function loop() {
    requestAnimationFrame(loop);
    controls.update();

    if (viewerObj.gateGroup) {
      const targetY = viewerObj.coverOpen ? 1.15 : 0;
      viewerObj.gateGroup.position.y += (targetY - viewerObj.gateGroup.position.y) * 0.1;
    }

    if (viewerObj.flowArrows.length > 0) {
      const s = state.sensors.find((x) => x.id === state.selectedSensorId) || state.sensors[0];
      const topY = 0.32 + (s.waterLevel / 280) * 1.65;
      viewerObj.flowArrows.forEach((a) => {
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

export function resizeViewer(key) {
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

export function initHero3D() {
  if (!viewers.hero) {
    viewers.hero = createSurabayaThreeScene('heroCanvasContainer', { mode: 'cutaway', autoRotate: true });
  }
}

function paintSurabayaGroundCanvas() {
  const groundCanvas = document.createElement('canvas');
  groundCanvas.width = 1024;
  groundCanvas.height = 1024;
  const gCtx = groundCanvas.getContext('2d');

  const toPx = (lat, lng) => {
    const nx = (lng - LOGIN_MAP_BOUNDS.minLng) / (LOGIN_MAP_BOUNDS.maxLng - LOGIN_MAP_BOUNDS.minLng);
    const nz = 1 - (lat - LOGIN_MAP_BOUNDS.minLat) / (LOGIN_MAP_BOUNDS.maxLat - LOGIN_MAP_BOUNDS.minLat);
    return { x: nx * groundCanvas.width, y: nz * groundCanvas.height };
  };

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
  const coastPts = [
    [-7.190, 112.635], [-7.190, 112.835], [-7.365, 112.835], [-7.365, 112.818],
    [-7.310, 112.816], [-7.255, 112.805], [-7.212, 112.785], [-7.204, 112.735],
    [-7.218, 112.690], [-7.212, 112.635]
  ];
  coastPts.forEach(([lat, lng], idx) => {
    const pt = toPx(lat, lng);
    if (idx === 0) gCtx.moveTo(pt.x, pt.y);
    else gCtx.lineTo(pt.x, pt.y);
  });
  gCtx.closePath();
  gCtx.fill();

  gCtx.fillStyle = '#9cd4a6';
  LOGIN_MAP_GREEN_ZONES.forEach((gz) => {
    const gp = toPx(gz.lat, gz.lng);
    gCtx.beginPath();
    gCtx.ellipse(gp.x, gp.y, gz.rx, gz.ry, 0, 0, Math.PI * 2);
    gCtx.fill();
  });

  gCtx.lineCap = 'round';
  gCtx.lineJoin = 'round';
  LOGIN_MAP_RIVERS.forEach((rv) => {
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

  LOGIN_MAP_ROADS.forEach((road) => {
    const isToll = road.type === 'toll';
    const strokePass = (style, width) => {
      gCtx.strokeStyle = style;
      gCtx.lineWidth = width;
      gCtx.beginPath();
      road.coords.forEach((c, idx) => {
        const p = toPx(c[0], c[1]);
        if (idx === 0) gCtx.moveTo(p.x, p.y);
        else gCtx.lineTo(p.x, p.y);
      });
      gCtx.stroke();
    };
    strokePass(isToll ? '#d97706' : '#cbd5e1', isToll ? 7 : 5.5);
    strokePass(isToll ? '#fef3c7' : '#ffffff', isToll ? 4.5 : 3.5);
  });

  return groundCanvas;
}

export function initLogin3D() {
  const THREE = window.THREE;
  if (viewers.login) {
    resizeViewer('login');
    return;
  }

  const container = document.getElementById('login3dContainer');
  if (!container || typeof THREE === 'undefined') return;

  const oldCanvas = container.querySelector('canvas');
  if (oldCanvas) oldCanvas.remove();

  const worldW = 220;
  const worldD = 200;
  const toWorld = (lat, lng) => {
    const nx = (lng - LOGIN_MAP_BOUNDS.minLng) / (LOGIN_MAP_BOUNDS.maxLng - LOGIN_MAP_BOUNDS.minLng);
    const nz = 1 - (lat - LOGIN_MAP_BOUNDS.minLat) / (LOGIN_MAP_BOUNDS.maxLat - LOGIN_MAP_BOUNDS.minLat);
    return { x: (nx - 0.5) * worldW, z: (nz - 0.5) * worldD };
  };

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

  const groundTex = new THREE.CanvasTexture(paintSurabayaGroundCanvas());
  groundTex.anisotropy = 4;
  const groundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(worldW, worldD),
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.9, metalness: 0.05 })
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  mapGroup.add(groundMesh);

  const riverMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.15 });
  LOGIN_MAP_RIVERS.forEach((rv) => {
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

  LOGIN_MAP_LANDMARKS.forEach((lm) => {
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

  const floodBlocks = LOGIN_MAP_FLOOD_SPOTS.map((sp) => {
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
  const rainPoints = new THREE.Points(
    rainGeo,
    new THREE.PointsMaterial({ color: 0x0284c7, size: 0.55, transparent: true, opacity: 0.6 })
  );
  scene.add(rainPoints);

  camera.position.set(0, 92, 118);
  controls.target.set(0, 0, 0);
  controls.update();

  viewers.login = { container, scene, camera, renderer, controls };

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

export function updateAll3DViewers() {
  const selected = state.sensors.find((x) => x.id === state.selectedSensorId) || state.sensors[0];

  Object.entries(viewers).forEach(([key, v]) => {
    if (!v) return;
    if (v.beaconMeshes) {
      state.sensors.forEach((s) => {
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
      v.floodZoneMeshes.forEach((z) => {
        z.visible = uiFlags.showFloodZonesOnMap;
      });
    }

    if ((key === 'cutaway' || key === 'hero') && v.waterMeshes && v.waterMeshes[0] && selected) {
      const hMeters = Math.max(0.2, (selected.waterLevel / 280) * 1.65);
      v.waterMeshes[0].scale.y = hMeters;
      v.waterMeshes[0].position.y = 0.32 + hMeters / 2;
    }
  });
}

on('sensor:selected', () => updateAll3DViewers());
