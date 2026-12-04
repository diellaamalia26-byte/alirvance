/**
 * Geographic dataset for the Surabaya 3D login backdrop scene.
 */

export const LOGIN_MAP_BOUNDS = {
  minLat: -7.365,
  maxLat: -7.190,
  minLng: 112.635,
  maxLng: 112.835
};

export const LOGIN_MAP_ROADS = [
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

export const LOGIN_MAP_RIVERS = [
  { width: 2.2, coords: [[-7.3015, 112.7385], [-7.2870, 112.7435], [-7.2720, 112.7475], [-7.2595, 112.7450], [-7.2465, 112.7395], [-7.2320, 112.7365], [-7.2120, 112.7345]] },
  { width: 2.6, coords: [[-7.3015, 112.7385], [-7.3045, 112.7560], [-7.3075, 112.7790], [-7.3110, 112.8050], [-7.3140, 112.8250]] },
  { width: 2.5, coords: [[-7.3450, 112.6680], [-7.3280, 112.6950], [-7.3140, 112.7180], [-7.3015, 112.7385]] },
  { width: 1.5, coords: [[-7.2720, 112.7550], [-7.2735, 112.7750], [-7.2750, 112.7960], [-7.2765, 112.8150]] },
  { width: 1.7, coords: [[-7.2480, 112.7010], [-7.2340, 112.6940], [-7.2210, 112.6880]] },
  { width: 1.4, coords: [[-7.2350, 112.7680], [-7.2240, 112.7760], [-7.2130, 112.7820]] }
];

export const LOGIN_MAP_LANDMARKS = [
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

export const LOGIN_MAP_FLOOD_SPOTS = [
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

export const LOGIN_MAP_GREEN_ZONES = [
  { lat: -7.308, lng: 112.808, rx: 48, ry: 82 },
  { lat: -7.282, lng: 112.794, rx: 32, ry: 28 },
  { lat: -7.295, lng: 112.737, rx: 21, ry: 19 },
  { lat: -7.315, lng: 112.678, rx: 42, ry: 32 }
];
