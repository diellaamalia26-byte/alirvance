/**
 * Three.js 3D visualizers: Daylight Cartographic GIS Surabaya map and sluice-gate cutaway.
 */

import {
  latLngToWorld,
  SENSOR_GEO_COORDS,
  SURABAYA_ARTERIAL_ROADS,
  SURABAYA_BOUNDS,
  SURABAYA_BRIDGES,
  SURABAYA_FLOOD_ZONES,
  SURABAYA_GREEN_ZONES,
  SURABAYA_LANDMARKS,
  SURABAYA_MAP_LABELS,
  SURABAYA_PUMP_HOUSES,
  SURABAYA_TREES,
  SURABAYA_URBAN_BLOCKS,
  SURABAYA_WATERWAYS,
  WORLD_DEPTH,
  WORLD_WIDTH
} from '../config/surabaya-map-data.js';
import { on } from '../core/events.js';
import { getStatusInfo, selectGlobalSensor, state, uiFlags } from '../core/state.js';

export const viewers = {};

let cachedGroundCanvas = null;
const cachedFacadeCanvases = new Map();

function getDaylightSurabayaGroundCanvas() {
  if (cachedGroundCanvas) return cachedGroundCanvas;

  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const toPx = (lat, lng) => {
    const nx = (lng - SURABAYA_BOUNDS.minLng) / (SURABAYA_BOUNDS.maxLng - SURABAYA_BOUNDS.minLng);
    const nz = 1 - (lat - SURABAYA_BOUNDS.minLat) / (SURABAYA_BOUNDS.maxLat - SURABAYA_BOUNDS.minLat);
    return { x: nx * size, y: nz * size };
  };

  // Balanced cool slate-sand land base (prevents blown-out white glare)
  ctx.fillStyle = '#DAE4EC';
  ctx.fillRect(0, 0, size, size);

  // Subtle urban grid
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.16)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i <= size; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Selat Madura coastal sea (north & east Surabaya)
  ctx.fillStyle = '#6AB8DE';
  ctx.beginPath();
  const coastCoords = [
    [-7.190, 112.635], [-7.190, 112.835], [-7.365, 112.835], [-7.365, 112.818],
    [-7.310, 112.816], [-7.255, 112.805], [-7.212, 112.785], [-7.204, 112.735],
    [-7.218, 112.690], [-7.212, 112.635]
  ];
  coastCoords.forEach(([lat, lng], idx) => {
    const p = toPx(lat, lng);
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fill();

  // Subtle coastal shoreline edge
  ctx.strokeStyle = '#4C9EC9';
  ctx.lineWidth = 4;
  ctx.beginPath();
  coastCoords.slice(3).forEach(([lat, lng], idx) => {
    const p = toPx(lat, lng);
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();

  // Parks & Mangrove Wonorejo
  ctx.fillStyle = '#89CC98';
  SURABAYA_GREEN_ZONES.forEach((gz) => {
    const gp = toPx(gz.lat, gz.lng);
    ctx.beginPath();
    ctx.ellipse(gp.x, gp.y, gz.rx, gz.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Riverbeds painted with bank outlines on the base map
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  SURABAYA_WATERWAYS.forEach((river) => {
    ctx.strokeStyle = '#9BB5C7';
    ctx.lineWidth = river.width * 11.5;
    ctx.beginPath();
    river.coords.forEach((c, idx) => {
      const pt = toPx(c[0], c[1]);
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();

    ctx.strokeStyle = '#38A6DC';
    ctx.lineWidth = river.width * 8.2;
    ctx.beginPath();
    river.coords.forEach((c, idx) => {
      const pt = toPx(c[0], c[1]);
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();
  });

  // Arterial roads & tollway
  SURABAYA_ARTERIAL_ROADS.forEach((road) => {
    const isToll = road.type === 'toll';
    const strokeRoad = (color, width, dash = []) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      road.coords.forEach((c, idx) => {
        const pt = toPx(c[0], c[1]);
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
    };
    strokeRoad(isToll ? '#B45309' : '#94A3B8', isToll ? 13 : 10);
    strokeRoad(isToll ? '#FDE68A' : '#F8FAFC', isToll ? 8 : 6);
    strokeRoad('#F59E0B', 1.5, [12, 10]);
  });
  ctx.setLineDash([]);

  // Cartographic district & river labels
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  SURABAYA_MAP_LABELS.forEach((lbl) => {
    const lp = toPx(lbl.lat, lbl.lng);
    ctx.font = `700 ${lbl.size}px 'Segoe UI', Roboto, Arial, sans-serif`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.strokeText(lbl.text, lp.x, lp.y);
    ctx.fillStyle = lbl.color;
    ctx.fillText(lbl.text, lp.x, lp.y);
  });

  cachedGroundCanvas = canvas;
  return cachedGroundCanvas;
}

function getFacadeCanvas(baseHex) {
  if (cachedFacadeCanvases.has(baseHex)) return cachedFacadeCanvases.get(baseHex);
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#' + baseHex.toString(16).padStart(6, '0');
  ctx.fillRect(0, 0, 128, 256);

  ctx.fillStyle = '#5BBCE8';
  for (let y = 12; y < 244; y += 20) {
    for (let x = 10; x < 118; x += 22) {
      ctx.fillRect(x, y, 14, 12);
    }
  }
  cachedFacadeCanvases.set(baseHex, c);
  return c;
}

function createRibbonFromCoords(THREE, coords, width, yPos, material) {
  const points = coords.map((c) => {
    const w = latLngToWorld(c[0], c[1]);
    return new THREE.Vector3(w.x, yPos, w.z);
  });
  if (points.length < 2) return null;

  const positions = [];
  const indices = [];
  const halfW = width * 0.5;

  for (let i = 0; i < points.length; i++) {
    const curr = points[i];
    const prev = i > 0 ? points[i - 1] : curr;
    const next = i < points.length - 1 ? points[i + 1] : curr;
    const dir = new THREE.Vector3().subVectors(next, prev).normalize();
    const perp = new THREE.Vector3(-dir.z, 0, dir.x);

    const left = new THREE.Vector3().copy(curr).addScaledVector(perp, halfW);
    const right = new THREE.Vector3().copy(curr).addScaledVector(perp, -halfW);
    positions.push(left.x, left.y, left.z, right.x, right.y, right.z);

    if (i < points.length - 1) {
      const base = i * 2;
      // Winding order facing +Y (upward) so top surface renders and raycaster hits cleanly
      indices.push(base, base + 2, base + 1);
      indices.push(base + 1, base + 2, base + 3);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

function addSurabayaBridges(THREE, mapGroup) {
  const bridgeDeckMat = new THREE.MeshStandardMaterial({ color: 0xF1F5F9, roughness: 0.65 });
  const bridgeRailMat = new THREE.MeshStandardMaterial({ color: 0xD97706, roughness: 0.5 });
  SURABAYA_BRIDGES.forEach((br) => {
    const pos = latLngToWorld(br.lat, br.lng);
    const brGroup = new THREE.Group();
    brGroup.position.set(pos.x, 0.38, pos.z);
    brGroup.rotation.y = br.rot;

    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.28, 1.45), bridgeDeckMat);
    deck.castShadow = true;
    brGroup.add(deck);

    const rail1 = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.34, 0.12), bridgeRailMat);
    rail1.position.set(0, 0.22, 0.66);
    brGroup.add(rail1);

    const rail2 = rail1.clone();
    rail2.position.z = -0.66;
    brGroup.add(rail2);

    mapGroup.add(brGroup);
  });
}

function addSurabayaUrbanBlocks(THREE, mapGroup) {
  const blockMats = [
    new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0xD5E1EC, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0xEDF2F7, roughness: 0.8 })
  ];
  SURABAYA_URBAN_BLOCKS.forEach(([lat, lng, w, h, d], idx) => {
    const pos = latLngToWorld(lat, lng);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), blockMats[idx % blockMats.length]);
    mesh.position.set(pos.x, h * 0.5, pos.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mapGroup.add(mesh);
  });
}

function addSurabayaLandmarks(THREE, mapGroup) {
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xB8C7D6, roughness: 0.7 });
  const facadeMaterials = new Map();

  SURABAYA_LANDMARKS.forEach((lm) => {
    const pos = latLngToWorld(lm.lat, lm.lng);
    const group = new THREE.Group();
    group.position.set(pos.x, 0, pos.z);

    if (!facadeMaterials.has(lm.color)) {
      const tex = new THREE.CanvasTexture(getFacadeCanvas(lm.color));
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      facadeMaterials.set(lm.color, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0.08 }));
    }
    const wallMat = facadeMaterials.get(lm.color);

    if (lm.style === 'monument') {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 1.2, 16), roofMat);
      base.position.y = 0.6;
      base.castShadow = true;
      group.add(base);

      const spire = new THREE.Mesh(
        new THREE.ConeGeometry(0.65, lm.h, 16),
        new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.35 })
      );
      spire.position.y = 1.2 + lm.h * 0.5;
      spire.castShadow = true;
      group.add(spire);
    } else if (lm.style === 'suramadu') {
      const pylonMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.45 });
      [-1.1, 1.1].forEach((offsetZ) => {
        const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, lm.h, 0.35), pylonMat);
        p1.position.set(-0.5, lm.h * 0.5, offsetZ);
        p1.castShadow = true;
        group.add(p1);

        const p2 = p1.clone();
        p2.position.x = 0.5;
        group.add(p2);

        const beam = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 0.35), pylonMat);
        beam.position.set(0, lm.h * 0.78, offsetZ);
        group.add(beam);
      });
    } else if (lm.style === 'mosque') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(lm.w, lm.h * 0.55, lm.d), wallMat);
      body.position.y = lm.h * 0.275;
      body.castShadow = true;
      group.add(body);

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(lm.w * 0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
        new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.35 })
      );
      dome.position.y = lm.h * 0.55;
      group.add(dome);
    } else if (lm.style === 'mall_tower') {
      const podiumH = lm.h * 0.35;
      const podium = new THREE.Mesh(new THREE.BoxGeometry(lm.w, podiumH, lm.d), wallMat);
      podium.position.y = podiumH * 0.5;
      podium.castShadow = true;
      podium.receiveShadow = true;
      group.add(podium);

      const tower = new THREE.Mesh(new THREE.BoxGeometry(lm.w * 0.52, lm.h * 0.65, lm.d * 0.55), wallMat);
      tower.position.set(-lm.w * 0.15, podiumH + lm.h * 0.325, 0);
      tower.castShadow = true;
      group.add(tower);
    } else {
      const bMesh = new THREE.Mesh(new THREE.BoxGeometry(lm.w, lm.h, lm.d), wallMat);
      bMesh.position.y = lm.h * 0.5;
      bMesh.castShadow = true;
      bMesh.receiveShadow = true;
      group.add(bMesh);

      if (lm.style === 'port') {
        const craneMat = new THREE.MeshStandardMaterial({ color: 0xE11D48, roughness: 0.5 });
        [-1.2, 1.2].forEach((cx) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.2, 0.22), craneMat);
          post.position.set(cx, 1.6, -1.6);
          group.add(post);
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 2.6), craneMat);
          arm.position.set(cx, 3.1, -2.2);
          group.add(arm);
        });
      }
    }

    mapGroup.add(group);
  });
}

function addSurabayaTrees(THREE, mapGroup) {
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.9 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x229A4E, roughness: 0.8 });

  SURABAYA_TREES.forEach((cluster, cIdx) => {
    const center = latLngToWorld(cluster.lat, cluster.lng);
    for (let i = 0; i < cluster.count; i++) {
      const angle = (i / cluster.count) * Math.PI * 2 + cIdx;
      const radius = ((i % 3) + 1) * (cluster.spread / 3);
      const tree = new THREE.Group();
      tree.position.set(center.x + Math.cos(angle) * radius, 0, center.z + Math.sin(angle) * radius);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.7, 6), trunkMat);
      trunk.position.y = 0.35;
      tree.add(trunk);

      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), foliageMat);
      crown.position.y = 1.05;
      crown.castShadow = true;
      tree.add(crown);

      mapGroup.add(tree);
    }
  });
}

function addSurabayaPumpHouses(THREE, mapGroup) {
  const pumpBaseMat = new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.45 });
  SURABAYA_PUMP_HOUSES.forEach((pump) => {
    const pos = latLngToWorld(pump.lat, pump.lng);
    const group = new THREE.Group();
    group.position.set(pos.x, 0, pos.z);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.75, 1.0, 14), pumpBaseMat);
    base.position.y = 0.5;
    base.castShadow = true;
    group.add(base);

    const roof = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.62, 0.25, 14),
      new THREE.MeshStandardMaterial({ color: 0x0EA5E9, roughness: 0.4 })
    );
    roof.position.y = 1.1;
    group.add(roof);

    mapGroup.add(group);
  });
}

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

function buildSurabayaGisScene(scene, camera, renderer, controls, options = {}) {
  const THREE = window.THREE;
  scene.background = new THREE.Color(0xCDE3F2);
  scene.fog = new THREE.FogExp2(0xCDE3F2, 0.0020);

  camera.fov = 44;
  camera.far = 1000;
  camera.updateProjectionMatrix();
  camera.position.set(0, 88, 108);

  controls.target.set(0, 0, 0);
  controls.enablePan = true;
  controls.screenSpacePanning = false;
  controls.panSpeed = 1.15;
  controls.minDistance = 28;
  controls.maxDistance = 220;
  controls.maxPolarAngle = Math.PI / 2.15;
  if (THREE.MOUSE) {
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.PAN,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.ROTATE
    };
  }
  if (THREE.TOUCH) {
    controls.touches = {
      ONE: THREE.TOUCH.PAN,
      TWO: THREE.TOUCH.DOLLY_ROTATE
    };
  }
  controls.addEventListener('change', () => {
    controls.target.x = Math.max(-WORLD_WIDTH * 0.5, Math.min(WORLD_WIDTH * 0.5, controls.target.x));
    controls.target.z = Math.max(-WORLD_DEPTH * 0.5, Math.min(WORLD_DEPTH * 0.5, controls.target.z));
  });
  controls.update();

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.ACESFilmicToneMapping) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
  }

  // Calibrated daylight lighting (preserves contrast without blowing out white areas)
  const hemiLight = new THREE.HemisphereLight(0xF4F9FC, 0x9BB2C4, 0.62);
  hemiLight.position.set(0, 120, 0);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xFFF6E0, 0.68);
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

  const groundTex = new THREE.CanvasTexture(getDaylightSurabayaGroundCanvas());
  groundTex.anisotropy = 4;
  const groundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(WORLD_WIDTH, WORLD_DEPTH),
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.95, metalness: 0.02 })
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  mapGroup.add(groundMesh);

  // Subtle embankment & glossy 3D river ribbons across all 15 Surabaya waterways
  const bankMat = new THREE.MeshStandardMaterial({ color: 0xB8CDD9, roughness: 0.85, side: THREE.DoubleSide });
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const riverRibbons = {};
  SURABAYA_WATERWAYS.forEach((river) => {
    const bankMesh = createRibbonFromCoords(THREE, river.coords, river.width + 0.6, 0.08, bankMat);
    if (bankMesh) mapGroup.add(bankMesh);

    const isInitialSelected = river.sensorId === state.selectedSensorId;
    const mat = new THREE.MeshStandardMaterial({
      color: isInitialSelected ? 0x00A8E8 : 0x4FB4E0,
      emissive: isInitialSelected ? 0x0284C7 : 0x0C4A6E,
      emissiveIntensity: isInitialSelected ? 0.45 : 0.06,
      roughness: 0.25,
      metalness: 0.15,
      side: THREE.DoubleSide
    });
    const mesh = createRibbonFromCoords(THREE, river.coords, river.width, 0.18, mat);
    if (!mesh) return;
    if (isInitialSelected) mesh.position.y = 0.14;
    mapGroup.add(mesh);

    const hitMesh = createRibbonFromCoords(THREE, river.coords, river.width + 3.2, 0.22, hitMat);
    if (hitMesh) mapGroup.add(hitMesh);

    const pts = river.coords.map((c) => {
      const w = latLngToWorld(c[0], c[1]);
      return new THREE.Vector3(w.x, 0.55, w.z);
    });
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    pts.forEach((p) => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    });
    const center = new THREE.Vector3((minX + maxX) * 0.5, 0, (minZ + maxZ) * 0.5);
    const span = Math.max(maxX - minX, maxZ - minZ);

    // Precompute cumulative segment lengths for smooth flow arrow interpolation
    const cumLengths = [0];
    let totalLen = 0;
    for (let i = 1; i < pts.length; i++) {
      totalLen += pts[i].distanceTo(pts[i - 1]);
      cumLengths.push(totalLen);
    }

    if (river.sensorId) {
      mesh.userData = { sensorId: river.sensorId };
      if (bankMesh) bankMesh.userData = { sensorId: river.sensorId };
      if (hitMesh) hitMesh.userData = { sensorId: river.sensorId };
      riverRibbons[river.sensorId] = { mesh, bankMesh, hitMesh, mat, pts, cumLengths, totalLen, center, span };
    }
  });

  // Animated 3D flow arrows showing exact downstream direction of the selected river
  const gisFlowArrows = [];
  if (options.includeSensorBeacons) {
    const arrowGeo = new THREE.ConeGeometry(0.62, 1.55, 8);
    arrowGeo.rotateX(Math.PI / 2);
    const arrowMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
    for (let i = 0; i < 8; i++) {
      const cone = new THREE.Mesh(arrowGeo, arrowMat);
      mapGroup.add(cone);
      gisFlowArrows.push(cone);
    }
  }

  addSurabayaBridges(THREE, mapGroup);
  addSurabayaUrbanBlocks(THREE, mapGroup);
  addSurabayaLandmarks(THREE, mapGroup);
  addSurabayaTrees(THREE, mapGroup);
  addSurabayaPumpHouses(THREE, mapGroup);

  // Sleek, low-profile 3D flood-zone markers
  const floodZoneMeshes = [];
  const floodBlocks = SURABAYA_FLOOD_ZONES.map((zone) => {
    const pos = latLngToWorld(zone.lat, zone.lng);
    const group = new THREE.Group();
    group.position.set(pos.x, 0, pos.z);

    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.45, 24),
      new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.14;
    group.add(ringMesh);

    const blockMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 1, 16),
      new THREE.MeshStandardMaterial({ color: 0x10b981, transparent: true, opacity: 0.55, roughness: 0.3 })
    );
    blockMesh.position.y = 0.2;
    group.add(blockMesh);

    mapGroup.add(group);
    floodZoneMeshes.push(group);
    return { zone, blockMesh, ringMesh };
  });

  // Sleek telemetry beacons placed accurately on top of the 15 river stations
  const beaconMeshes = {};
  if (options.includeSensorBeacons) {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x123B35, roughness: 0.6 });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.4 });
    state.sensors.forEach((s) => {
      const geo = SENSOR_GEO_COORDS[s.id];
      if (!geo) return;
      const p = latLngToWorld(geo.lat, geo.lng);
      const st = getStatusInfo(s);

      const sphere = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.15, 1),
        new THREE.MeshStandardMaterial({
          color: st.color,
          emissive: st.color,
          emissiveIntensity: 0.28,
          roughness: 0.25
        })
      );
      sphere.position.set(p.x, 4.3, p.z);
      sphere.castShadow = true;
      sphere.userData = { sensorId: s.id };

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.4, 8), poleMat);
      pole.position.set(0, -2.5, 0);
      pole.userData = { sensorId: s.id };
      sphere.add(pole);

      const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.16, 12), collarMat);
      baseRing.position.set(0, -4.1, 0);
      baseRing.userData = { sensorId: s.id };
      sphere.add(baseRing);

      mapGroup.add(sphere);
      beaconMeshes[s.id] = sphere;
    });

    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    const pickables = [
      ...Object.values(beaconMeshes),
      ...Object.values(riverRibbons).map((r) => r.mesh),
      ...Object.values(riverRibbons).map((r) => r.hitMesh).filter(Boolean),
      ...Object.values(riverRibbons).map((r) => r.bankMesh).filter(Boolean)
    ];

    const getPickedSensorId = (obj) => {
      let cur = obj;
      while (cur) {
        if (cur.userData && cur.userData.sensorId) return cur.userData.sensorId;
        cur = cur.parent;
      }
      return null;
    };

    let downPos = null;
    renderer.domElement.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      downPos = { x: e.clientX, y: e.clientY };
    });

    renderer.domElement.addEventListener('pointermove', (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(ptr, camera);
      const hits = ray.intersectObjects(pickables, true);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    });

    renderer.domElement.addEventListener('pointerup', (e) => {
      if (!downPos) return;
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (moved > 10) return;

      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(ptr, camera);
      const hits = ray.intersectObjects(pickables, true);
      if (hits.length > 0) {
        const sensorId = getPickedSensorId(hits[0].object);
        if (sensorId) selectGlobalSensor(sensorId);
      }
    });
  }

  const rainCount = 1200;
  const rainPos = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (Math.random() - 0.5) * WORLD_WIDTH;
    rainPos[i * 3 + 1] = Math.random() * 65;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * WORLD_DEPTH;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.PointsMaterial({ color: 0x0284C7, size: 0.5, transparent: true, opacity: 0.58 });
  const rainPoints = new THREE.Points(rainGeo, rainMat);
  scene.add(rainPoints);

  return {
    beaconMeshes,
    riverRibbons,
    gisFlowArrows,
    floodZoneMeshes,
    floodBlocks,
    rainGeo,
    rainPoints,
    rainCount,
    setViewMode(mode) {
      controls.target.set(0, 0, 0);
      if (mode === '2d') {
        camera.position.set(0, 155, 0.01);
      } else {
        camera.position.set(0, 88, 108);
      }
      controls.update();
    },
    focusSensor(sensor, mode = '3d') {
      if (!sensor) return;
      const ribbon = riverRibbons[sensor.id];
      const geo = SENSOR_GEO_COORDS[sensor.id];
      const center = ribbon ? ribbon.center : (geo ? latLngToWorld(geo.lat, geo.lng) : { x: 0, z: 0 });
      const span = ribbon ? ribbon.span : 28;
      const dist = Math.max(24, Math.min(58, span * 0.95));

      controls.target.set(center.x, 0, center.z);
      if (mode === '2d') {
        camera.position.set(center.x, dist * 1.32, center.z + 0.01);
      } else {
        camera.position.set(center.x + dist * 0.22, dist * 0.78, center.z + dist * 0.92);
      }
      controls.update();
    }
  };
}

export function createSurabayaThreeScene(containerId, options = { mode: 'riverMap', autoRotate: false }) {
  const THREE = window.THREE;
  const container = document.getElementById(containerId);
  if (!container || typeof THREE === 'undefined') return null;

  const oldCanvas = container.querySelector('canvas');
  if (oldCanvas) oldCanvas.remove();

  const scene = new THREE.Scene();
  const w = container.clientWidth || 600;
  const h = container.clientHeight || 400;
  const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 1000);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.insertBefore(renderer.domElement, container.firstChild);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.autoRotate = !!options.autoRotate;
  controls.autoRotateSpeed = options.mode === 'cutaway' ? 0.75 : 0.45;
  controls.maxPolarAngle = Math.PI / 2.1;

  let extras;
  if (options.mode === 'cutaway') {
    scene.background = new THREE.Color(options.bg || '#E3F3F7');
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8BA69B, 0.92));
    const sun = new THREE.DirectionalLight(0xffffff, 0.8);
    sun.position.set(14, 22, 12);
    scene.add(sun);
    extras = buildCutawaySluiceScene(scene, camera);
  } else {
    extras = buildSurabayaGisScene(scene, camera, renderer, controls, {
      includeSensorBeacons: !options.hideSensorBeacons
    });
  }

  const viewerObj = {
    container,
    scene,
    camera,
    renderer,
    controls,
    beaconMeshes: extras.beaconMeshes || {},
    riverRibbons: extras.riverRibbons || {},
    gisFlowArrows: extras.gisFlowArrows || [],
    floodZoneMeshes: extras.floodZoneMeshes || [],
    floodBlocks: extras.floodBlocks || [],
    rainGeo: extras.rainGeo || null,
    rainPoints: extras.rainPoints || null,
    rainCount: extras.rainCount || 0,
    waterMeshes: extras.waterMeshes || [],
    gateGroup: extras.gateGroup || null,
    flowArrows: extras.flowArrows || [],
    setViewMode: extras.setViewMode || null,
    focusSensor: extras.focusSensor || null,
    coverOpen: false
  };

  let simClock = 0;
  let riverFlowPhase = 0;
  function loop() {
    requestAnimationFrame(loop);
    if (!container.isConnected || container.offsetParent === null) return;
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

    if (viewerObj.gisFlowArrows.length > 0) {
      const activeRibbon = viewerObj.riverRibbons[state.selectedSensorId];
      if (activeRibbon && activeRibbon.totalLen > 0) {
        riverFlowPhase = (riverFlowPhase + 0.0032) % 1;
        const { pts, cumLengths, totalLen } = activeRibbon;
        const count = viewerObj.gisFlowArrows.length;

        viewerObj.gisFlowArrows.forEach((arrow, idx) => {
          arrow.visible = true;
          const targetDist = ((riverFlowPhase + idx / count) % 1) * totalLen;
          let segIdx = 0;
          while (segIdx < cumLengths.length - 2 && cumLengths[segIdx + 1] < targetDist) {
            segIdx++;
          }
          const segStart = cumLengths[segIdx];
          const segLen = Math.max(0.001, cumLengths[segIdx + 1] - segStart);
          const alpha = (targetDist - segStart) / segLen;
          const p0 = pts[segIdx];
          const p1 = pts[segIdx + 1];

          arrow.position.set(
            p0.x + (p1.x - p0.x) * alpha,
            0.75,
            p0.z + (p1.z - p0.z) * alpha
          );
          arrow.rotation.y = Math.atan2(p1.x - p0.x, p1.z - p0.z);
        });
      } else {
        viewerObj.gisFlowArrows.forEach((arrow) => {
          arrow.visible = false;
        });
      }
    }

    if (viewerObj.floodBlocks.length > 0 && viewerObj.rainGeo) {
      simClock += 0.015;
      const selected = state.sensors.find((x) => x.id === state.selectedSensorId) || state.sensors[0];
      const simRainFromSensor = selected ? Math.max(0, (selected.waterLevel - 140) * 0.65) : 0;
      const rainMm = options.animatedDemoRain
        ? 25 + Math.sin(simClock) * 20
        : Math.max(6, simRainFromSensor);

      viewerObj.floodBlocks.forEach(({ zone, blockMesh, ringMesh }) => {
        const depth = Math.max(0, Math.round(rainMm * zone.sensitivity * 0.38));
        const col = depth < 10 ? 0x10b981 : depth <= 20 ? 0x0ea5e9 : depth <= 40 ? 0xf59e0b : 0xef4444;
        const hScale = Math.max(0.28, (depth / 65) * 8.5);
        blockMesh.scale.y = hScale;
        blockMesh.position.y = hScale * 0.5 + 0.08;
        blockMesh.material.color.setHex(col);
        ringMesh.material.color.setHex(col);
      });

      if (viewerObj.rainPoints) {
        viewerObj.rainPoints.visible = options.animatedDemoRain || rainMm > 12;
        if (viewerObj.rainPoints.visible) {
          const pArr = viewerObj.rainGeo.attributes.position.array;
          for (let i = 0; i < viewerObj.rainCount; i++) {
            pArr[i * 3 + 1] -= 0.9;
            if (pArr[i * 3 + 1] < 0) pArr[i * 3 + 1] = 65;
          }
          viewerObj.rainGeo.attributes.position.needsUpdate = true;
        }
      }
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
  if (viewers.hero) {
    resizeViewer('hero');
    return;
  }
  viewers.hero = createSurabayaThreeScene('heroCanvasContainer', { mode: 'cutaway', autoRotate: true });
}

export function initLogin3D() {
  if (viewers.login) {
    resizeViewer('login');
    return;
  }
  viewers.login = createSurabayaThreeScene('login3dContainer', {
    mode: 'riverMap',
    autoRotate: true,
    hideSensorBeacons: true,
    animatedDemoRain: true
  });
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

    if (v.riverRibbons) {
      Object.entries(v.riverRibbons).forEach(([sensorId, r]) => {
        const isSelected = sensorId === state.selectedSensorId;
        r.mat.color.setHex(isSelected ? 0x00A8E8 : 0x6AB7DB);
        r.mat.emissive.setHex(isSelected ? 0x0284C7 : 0x0C4A6E);
        r.mat.emissiveIntensity = isSelected ? 0.45 : 0.04;
        r.mesh.position.y = isSelected ? 0.14 : 0;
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
