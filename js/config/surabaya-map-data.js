/**
 * Geographic dataset for the Daylight Cartographic GIS 3D Surabaya Map,
 * aligned with the 15 Surabaya river & drainage channels.
 */

export const SURABAYA_BOUNDS = {
  minLat: -7.365,
  maxLat: -7.190,
  minLng: 112.635,
  maxLng: 112.835
};

export const WORLD_WIDTH = 220;
export const WORLD_DEPTH = 200;

export function latLngToWorld(lat, lng) {
  const nx = (lng - SURABAYA_BOUNDS.minLng) / (SURABAYA_BOUNDS.maxLng - SURABAYA_BOUNDS.minLng);
  const nz = 1 - (lat - SURABAYA_BOUNDS.minLat) / (SURABAYA_BOUNDS.maxLat - SURABAYA_BOUNDS.minLat);
  return {
    x: (nx - 0.5) * WORLD_WIDTH,
    z: (nz - 0.5) * WORLD_DEPTH
  };
}

export const SURABAYA_ARTERIAL_ROADS = [
  {
    name: 'Jl. Ahmad Yani',
    type: 'arterial',
    coords: [[-7.3510, 112.7288], [-7.3350, 112.7302], [-7.3180, 112.7325], [-7.3025, 112.7365]]
  },
  {
    name: 'Jl. Raya Darmo - Urip Sumoharjo',
    type: 'arterial',
    coords: [[-7.3025, 112.7365], [-7.2910, 112.7385], [-7.2795, 112.7412], [-7.2675, 112.7425]]
  },
  {
    name: 'Jl. Tunjungan - Gubernur Suryo - Pemuda',
    type: 'arterial',
    coords: [[-7.2675, 112.7425], [-7.2585, 112.7392], [-7.2638, 112.7455], [-7.2652, 112.7510]]
  },
  {
    name: 'Jl. Mayjen Sungkono',
    type: 'arterial',
    coords: [[-7.2935, 112.7320], [-7.2915, 112.7190], [-7.2888, 112.7055]]
  },
  {
    name: 'Jl. HR Muhammad',
    type: 'arterial',
    coords: [[-7.2888, 112.7055], [-7.2830, 112.6920], [-7.2785, 112.6810]]
  },
  {
    name: 'Jl. MERR (Dr. Ir. H. Soekarno)',
    type: 'arterial',
    coords: [[-7.3450, 112.7820], [-7.3260, 112.7810], [-7.3040, 112.7805], [-7.2820, 112.7815], [-7.2640, 112.7845], [-7.2465, 112.7875]]
  },
  {
    name: 'Jl. Kertajaya - Dharmawangsa',
    type: 'arterial',
    coords: [[-7.2785, 112.7520], [-7.2782, 112.7650], [-7.2780, 112.7815], [-7.2670, 112.7585]]
  },
  {
    name: 'Jl. Raya Gubeng - Biliton',
    type: 'arterial',
    coords: [[-7.2652, 112.7510], [-7.2725, 112.7515], [-7.2795, 112.7495]]
  },
  {
    name: 'Jl. Diponegoro - Pasar Kembang',
    type: 'arterial',
    coords: [[-7.2965, 112.7345], [-7.2845, 112.7325], [-7.2720, 112.7315], [-7.2625, 112.7310]]
  },
  {
    name: 'Jl. Demak - Dupak',
    type: 'arterial',
    coords: [[-7.2565, 112.7240], [-7.2460, 112.7225], [-7.2360, 112.7235]]
  },
  {
    name: 'Jl. Perak Barat - Kalianak',
    type: 'arterial',
    coords: [[-7.2360, 112.7235], [-7.2210, 112.7270], [-7.2075, 112.7295], [-7.2260, 112.6950]]
  },
  {
    name: 'Jl. Kenjeran - Kedung Cowek',
    type: 'arterial',
    coords: [[-7.2455, 112.7540], [-7.2420, 112.7710], [-7.2395, 112.7880], [-7.2160, 112.7815]]
  },
  {
    name: 'Jl. Raya Wiyung - Menganti',
    type: 'arterial',
    coords: [[-7.3045, 112.7235], [-7.3095, 112.7070], [-7.3130, 112.6895], [-7.3160, 112.6710]]
  },
  {
    name: 'Jl. Simo Hilir - Kupang Jaya',
    type: 'arterial',
    coords: [[-7.2690, 112.7050], [-7.2665, 112.7160], [-7.2785, 112.7065]]
  },
  {
    name: 'Jl. Raya Rungkut Industri',
    type: 'arterial',
    coords: [[-7.3260, 112.7810], [-7.3275, 112.7640], [-7.3285, 112.7480]]
  },
  {
    name: 'Tol Waru - Tanjung Perak',
    type: 'toll',
    coords: [[-7.3530, 112.7240], [-7.3240, 112.7160], [-7.2960, 112.7050], [-7.2680, 112.7080], [-7.2430, 112.7165], [-7.2130, 112.7260]]
  }
];

// Realistic Surabaya river & primary drainage network connecting all 15 stations
export const SURABAYA_WATERWAYS = [
  {
    sensorId: 'SBY-RIV-01',
    name: 'Kali Surabaya',
    width: 2.8,
    coords: [[-7.3450, 112.6680], [-7.3280, 112.6950], [-7.3168, 112.7115], [-7.3090, 112.7250], [-7.3015, 112.7385]]
  },
  {
    sensorId: 'SBY-RIV-02',
    name: 'Kanal Wonokromo',
    width: 2.9,
    coords: [[-7.3015, 112.7385], [-7.3045, 112.7560], [-7.3075, 112.7790], [-7.3105, 112.8050], [-7.3140, 112.8250]]
  },
  {
    sensorId: 'SBY-RIV-03',
    name: 'Kali Mas',
    width: 2.4,
    coords: [[-7.3015, 112.7385], [-7.2870, 112.7435], [-7.2720, 112.7475], [-7.2595, 112.7450], [-7.2465, 112.7395], [-7.2320, 112.7365], [-7.2120, 112.7345]]
  },
  {
    sensorId: 'SBY-RIV-08',
    name: 'Kali Pegirian',
    width: 1.7,
    coords: [[-7.2425, 112.7390], [-7.2335, 112.7435], [-7.2225, 112.7485], [-7.2105, 112.7525]]
  },
  {
    sensorId: 'SBY-RIV-09',
    name: 'Kali Krembangan',
    width: 1.6,
    coords: [[-7.2485, 112.7385], [-7.2415, 112.7305], [-7.2360, 112.7250], [-7.2245, 112.7215], [-7.2080, 112.7195]]
  },
  {
    sensorId: 'SBY-RIV-10',
    name: 'Kali Anak & Greges',
    width: 1.8,
    coords: [[-7.2570, 112.7095], [-7.2465, 112.7075], [-7.2395, 112.7055], [-7.2290, 112.6965], [-7.2135, 112.6880]]
  },
  {
    sensorId: 'SBY-RIV-07',
    name: 'Saluran Kalidami',
    width: 1.5,
    coords: [[-7.2745, 112.7520], [-7.2745, 112.7640], [-7.2738, 112.7820], [-7.2755, 112.8090]]
  },
  {
    sensorId: 'SBY-RIV-04',
    name: 'Kali Kepiting',
    width: 1.4,
    coords: [[-7.2625, 112.7535], [-7.2595, 112.7685], [-7.2605, 112.7845], [-7.2625, 112.8070]]
  },
  {
    sensorId: 'SBY-RIV-05',
    name: 'Saluran Mulyorejo',
    width: 1.4,
    coords: [[-7.2695, 112.7755], [-7.2695, 112.7925], [-7.2700, 112.8085]]
  },
  {
    sensorId: 'SBY-RIV-06',
    name: 'Saluran Kenjeran',
    width: 1.5,
    coords: [[-7.2455, 112.7580], [-7.2395, 112.7710], [-7.2350, 112.7820], [-7.2285, 112.7960]]
  },
  {
    sensorId: 'SBY-RIV-11',
    name: 'Saluran Kebon Agung',
    width: 1.5,
    coords: [[-7.3385, 112.7495], [-7.3365, 112.7710], [-7.3345, 112.7950], [-7.3340, 112.8170]]
  },
  {
    sensorId: 'SBY-RIV-12',
    name: 'Saluran Rungkut',
    width: 1.6,
    coords: [[-7.3265, 112.7610], [-7.3265, 112.7785], [-7.3255, 112.7980], [-7.3250, 112.8165]]
  },
  {
    sensorId: 'SBY-RIV-13',
    name: 'Kali Lamong',
    width: 2.5,
    coords: [[-7.2385, 112.6375], [-7.2260, 112.6540], [-7.2165, 112.6680], [-7.2090, 112.6810]]
  },
  {
    sensorId: 'SBY-RIV-14',
    name: 'Kali Sememi',
    width: 1.5,
    coords: [[-7.2620, 112.6410], [-7.2485, 112.6480], [-7.2340, 112.6595], [-7.2195, 112.6710]]
  },
  {
    sensorId: 'SBY-RIV-15',
    name: 'Saluran Kandangan',
    width: 1.5,
    coords: [[-7.2740, 112.6730], [-7.2610, 112.6710], [-7.2450, 112.6765], [-7.2170, 112.6870]]
  }
];

export const SURABAYA_BRIDGES = [
  { name: 'Jembatan Merah', lat: -7.2368, lng: 112.7375, rot: 0.1 },
  { name: 'Jembatan Petekan', lat: -7.2235, lng: 112.7355, rot: 0.08 },
  { name: 'Jembatan Pemuda', lat: -7.2645, lng: 112.7465, rot: 0.2 },
  { name: 'Jembatan Gubeng', lat: -7.2725, lng: 112.7478, rot: 0.15 },
  { name: 'Jembatan Joyoboyo', lat: -7.3018, lng: 112.7385, rot: 0.1 },
  { name: 'Jembatan Ngagel', lat: -7.2915, lng: 112.7445, rot: 0.15 },
  { name: 'Jembatan MERR Wonorejo', lat: -7.3075, lng: 112.7805, rot: 0.0 }
];

export const SURABAYA_LANDMARKS = [
  { name: 'Tunjungan Plaza', lat: -7.2624, lng: 112.7388, w: 3.4, d: 2.8, h: 11.5, style: 'mall_tower', color: 0xf8fafc },
  { name: 'Balai Kota Surabaya', lat: -7.2591, lng: 112.7475, w: 3.2, d: 2.2, h: 3.6, style: 'civic', color: 0xfef3c7 },
  { name: 'Tugu Pahlawan', lat: -7.2458, lng: 112.7378, w: 1.6, d: 1.6, h: 10.5, style: 'monument', color: 0xffffff },
  { name: 'Stasiun Gubeng', lat: -7.2654, lng: 112.7521, w: 3.0, d: 1.8, h: 3.2, style: 'station', color: 0xe2e8f0 },
  { name: 'RSUD Dr. Soetomo', lat: -7.2683, lng: 112.7582, w: 3.8, d: 2.8, h: 4.5, style: 'campus', color: 0xf1f5f9 },
  { name: 'Ciputra World Surabaya', lat: -7.2925, lng: 112.7195, w: 3.4, d: 2.6, h: 10.8, style: 'mall_tower', color: 0xf8fafc },
  { name: 'Pakuwon Mall Lontar', lat: -7.2892, lng: 112.6758, w: 4.2, d: 3.0, h: 11.2, style: 'mall_tower', color: 0xf1f5f9 },
  { name: 'Bundaran Satelit', lat: -7.2888, lng: 112.7055, w: 2.0, d: 2.0, h: 2.4, style: 'landmark', color: 0xe0f2fe },
  { name: 'Royal Plaza', lat: -7.3088, lng: 112.7352, w: 3.2, d: 2.4, h: 5.5, style: 'mall_tower', color: 0xfef9c3 },
  { name: 'CITO Waru', lat: -7.3485, lng: 112.7285, w: 3.2, d: 2.4, h: 6.2, style: 'mall_tower', color: 0xf1f5f9 },
  { name: 'Galaxy Mall', lat: -7.2755, lng: 112.7812, w: 3.2, d: 2.4, h: 6.5, style: 'mall_tower', color: 0xf8fafc },
  { name: 'Kampus ITS Sukolilo', lat: -7.2820, lng: 112.7945, w: 4.2, d: 3.2, h: 4.8, style: 'campus', color: 0xe2e8f0 },
  { name: 'Kampus Unair C', lat: -7.2665, lng: 112.7848, w: 3.6, d: 2.6, h: 4.6, style: 'campus', color: 0xf1f5f9 },
  { name: 'Kawasan SIER Rungkut', lat: -7.3285, lng: 112.7615, w: 4.6, d: 3.2, h: 3.4, style: 'industrial', color: 0xe2e8f0 },
  { name: 'Pelabuhan Tanjung Perak', lat: -7.2065, lng: 112.7315, w: 4.5, d: 2.6, h: 3.8, style: 'port', color: 0xdbeafe },
  { name: 'Jembatan Merah Plaza', lat: -7.2375, lng: 112.7362, w: 2.8, d: 2.2, h: 4.5, style: 'civic', color: 0xfef3c7 },
  { name: 'Jembatan Suramadu (Sisi Sby)', lat: -7.2070, lng: 112.7805, w: 1.8, d: 4.5, h: 12.5, style: 'suramadu', color: 0xffffff },
  { name: 'Trans Icon Surabaya', lat: -7.3340, lng: 112.7295, w: 2.8, d: 2.4, h: 10.2, style: 'mall_tower', color: 0xf8fafc },
  { name: 'Kebun Binatang Surabaya', lat: -7.2958, lng: 112.7372, w: 3.4, d: 2.8, h: 2.0, style: 'park', color: 0xdcfce7 },
  { name: 'Masjid Al-Akbar Surabaya', lat: -7.3365, lng: 112.7155, w: 3.2, d: 3.2, h: 7.8, style: 'mosque', color: 0xecfdf5 },
  { name: 'JW Marriott Surabaya', lat: -7.2618, lng: 112.7352, w: 2.2, d: 2.2, h: 10.4, style: 'mall_tower', color: 0xf1f5f9 },
  { name: 'Grand City Surabaya', lat: -7.2622, lng: 112.7505, w: 3.0, d: 2.4, h: 6.4, style: 'mall_tower', color: 0xf8fafc }
];

// Ambient urban district building blocks to give the 3D city natural depth
export const SURABAYA_URBAN_BLOCKS = [
  [-7.264, 112.742, 2.2, 2.8, 2.1], [-7.256, 112.744, 2.0, 2.2, 1.9],
  [-7.270, 112.734, 2.4, 3.2, 2.0], [-7.277, 112.739, 2.1, 2.6, 2.2],
  [-7.284, 112.740, 2.0, 2.2, 1.8], [-7.252, 112.736, 2.2, 2.4, 2.0],
  [-7.242, 112.734, 2.5, 2.0, 2.2], [-7.239, 112.728, 2.4, 1.8, 2.1],
  [-7.248, 112.720, 2.6, 1.6, 2.2], [-7.260, 112.724, 2.4, 1.7, 2.0],
  [-7.270, 112.718, 2.4, 1.9, 2.2], [-7.284, 112.716, 2.6, 2.4, 2.1],
  [-7.294, 112.708, 2.8, 2.2, 2.4], [-7.291, 112.690, 2.6, 2.5, 2.3],
  [-7.280, 112.696, 2.4, 2.1, 2.0], [-7.266, 112.692, 2.5, 1.8, 2.2],
  [-7.255, 112.685, 2.8, 1.7, 2.4], [-7.240, 112.752, 2.2, 1.8, 2.0],
  [-7.248, 112.762, 2.4, 1.9, 2.2], [-7.256, 112.774, 2.2, 1.8, 2.1],
  [-7.272, 112.766, 2.4, 2.0, 2.1], [-7.282, 112.772, 2.4, 2.1, 2.2],
  [-7.294, 112.766, 2.5, 1.9, 2.3], [-7.310, 112.762, 2.6, 1.8, 2.2],
  [-7.322, 112.752, 2.6, 2.0, 2.3], [-7.334, 112.742, 2.5, 1.9, 2.2],
  [-7.316, 112.728, 2.6, 2.2, 2.1], [-7.328, 112.718, 2.5, 1.9, 2.2],
  [-7.308, 112.705, 2.4, 1.7, 2.1], [-7.298, 112.748, 2.4, 2.0, 2.0]
];

export const SURABAYA_TREES = [
  { lat: -7.2905, lng: 112.7388, count: 14, spread: 3.5 },
  { lat: -7.2591, lng: 112.7475, count: 10, spread: 2.8 },
  { lat: -7.2958, lng: 112.7372, count: 16, spread: 4.0 },
  { lat: -7.2820, lng: 112.7945, count: 16, spread: 4.5 },
  { lat: -7.3080, lng: 112.8150, count: 22, spread: 5.5 },
  { lat: -7.2458, lng: 112.7378, count: 10, spread: 2.5 }
];

export const SURABAYA_PUMP_HOUSES = [
  { id: 'P01', name: 'Rumah Pompa Wonorejo', area: 'Rungkut / Timur', lat: -7.3085, lng: 112.8015, capacity: '18.5 m³/dtk', units: 6 },
  { id: 'P02', name: 'Rumah Pompa Kalidami', area: 'Mulyorejo / Timur', lat: -7.2745, lng: 112.7940, capacity: '15.0 m³/dtk', units: 5 },
  { id: 'P03', name: 'Pintu Air & Pompa Jagir', area: 'Wonokromo / Selatan', lat: -7.3018, lng: 112.7410, capacity: '22.0 m³/dtk', units: 6 },
  { id: 'P04', name: 'Rumah Pompa Gunungsari', area: 'Dukuh Pakis / Selatan', lat: -7.3145, lng: 112.7175, capacity: '12.5 m³/dtk', units: 4 },
  { id: 'P05', name: 'Rumah Pompa Greges / Kalianak', area: 'Asemrowo / Utara', lat: -7.2320, lng: 112.6930, capacity: '16.0 m³/dtk', units: 5 },
  { id: 'P06', name: 'Rumah Pompa Balongsari', area: 'Tandes / Barat', lat: -7.2590, lng: 112.6785, capacity: '10.5 m³/dtk', units: 4 },
  { id: 'P07', name: 'Rumah Pompa Kedung Cowek', area: 'Bulak / Utara', lat: -7.2165, lng: 112.7810, capacity: '11.0 m³/dtk', units: 4 },
  { id: 'P08', name: 'Rumah Pompa Dupak Bandarejo', area: 'Krembangan / Utara', lat: -7.2455, lng: 112.7185, capacity: '9.5 m³/dtk', units: 4 },
  { id: 'P09', name: 'Rumah Pompa Petekan Perak', area: 'Pabean Cantian / Utara', lat: -7.2230, lng: 112.7350, capacity: '14.0 m³/dtk', units: 5 },
  { id: 'P10', name: 'Rumah Pompa Simo Hilir', area: 'Sukomanunggal / Barat', lat: -7.2685, lng: 112.7045, capacity: '8.5 m³/dtk', units: 3 },
  { id: 'P11', name: 'Rumah Pompa Wiyung', area: 'Wiyung / Barat', lat: -7.3105, lng: 112.6990, capacity: '9.0 m³/dtk', units: 3 },
  { id: 'P12', name: 'Rumah Pompa Jemursari', area: 'Wonocolo / Selatan', lat: -7.3220, lng: 112.7425, capacity: '8.0 m³/dtk', units: 3 },
  { id: 'P13', name: 'Rumah Pompa Kenari', area: 'Genteng / Pusat', lat: -7.2615, lng: 112.7420, capacity: '10.0 m³/dtk', units: 4 },
  { id: 'P14', name: 'Rumah Pompa Rungkut Industri', area: 'Tenggilis Mejoyo', lat: -7.3280, lng: 112.7680, capacity: '11.5 m³/dtk', units: 4 }
];

export const SURABAYA_FLOOD_ZONES = [
  { id: 'Z01', name: 'Jl. Raya Wiyung - Babatan', area: 'Wiyung / Surabaya Barat', lat: -7.3115, lng: 112.6945, sensitivity: 0.72, coastal: false },
  { id: 'Z02', name: 'Jl. Simo Hilir - Kupang Jaya', area: 'Sukomanunggal / Barat', lat: -7.2690, lng: 112.7055, sensitivity: 0.78, coastal: false },
  { id: 'Z03', name: 'Jl. Mayjen Sungkono (Satelit)', area: 'Dukuh Pakis / Barat', lat: -7.2895, lng: 112.7085, sensitivity: 0.62, coastal: false },
  { id: 'Z04', name: 'Jl. HR Muhammad - Darmo Permai', area: 'Sukomanunggal / Barat', lat: -7.2825, lng: 112.6915, sensitivity: 0.65, coastal: false },
  { id: 'Z05', name: 'Jl. Margomulyo - Kalianak', area: 'Asemrowo / Utara', lat: -7.2355, lng: 112.6910, sensitivity: 0.85, coastal: true },
  { id: 'Z06', name: 'Jl. Perak Barat - Tanjung Perak', area: 'Pabean Cantian / Utara', lat: -7.2145, lng: 112.7285, sensitivity: 0.80, coastal: true },
  { id: 'Z07', name: 'Jl. Demak - Dupak Rukun', area: 'Krembangan / Utara', lat: -7.2465, lng: 112.7225, sensitivity: 0.74, coastal: false },
  { id: 'Z08', name: 'Jl. Kedung Cowek - Suramadu', area: 'Bulak / Utara', lat: -7.2185, lng: 112.7805, sensitivity: 0.79, coastal: true },
  { id: 'Z09', name: 'Jl. Kenjeran - Kapas Krampung', area: 'Tambaksari / Timur', lat: -7.2450, lng: 112.7625, sensitivity: 0.68, coastal: false },
  { id: 'Z10', name: 'Jl. Kalidami - Dharmahusada', area: 'Mulyorejo / Timur', lat: -7.2735, lng: 112.7785, sensitivity: 0.70, coastal: false },
  { id: 'Z11', name: 'Jl. MERR Soekarno - Wonorejo', area: 'Rungkut / Timur', lat: -7.3080, lng: 112.7825, sensitivity: 0.75, coastal: true },
  { id: 'Z12', name: 'Kawasan Rungkut Industri (SIER)', area: 'Tenggilis Mejoyo / Timur', lat: -7.3285, lng: 112.7650, sensitivity: 0.66, coastal: false },
  { id: 'Z13', name: 'Jl. Ahmad Yani - Frontage Dolog', area: 'Gayungan / Selatan', lat: -7.3345, lng: 112.7302, sensitivity: 0.64, coastal: false },
  { id: 'Z14', name: 'Jl. Ketintang - Jemursari', area: 'Wonocolo / Selatan', lat: -7.3195, lng: 112.7365, sensitivity: 0.67, coastal: false },
  { id: 'Z15', name: 'Jl. Raya Darmo - Diponegoro', area: 'Wonokromo / Pusat', lat: -7.2910, lng: 112.7380, sensitivity: 0.55, coastal: false },
  { id: 'Z16', name: 'Jl. Tunjungan - Embong Malang', area: 'Genteng / Pusat', lat: -7.2605, lng: 112.7375, sensitivity: 0.58, coastal: false },
  { id: 'Z17', name: 'Jl. Raya Gubeng - Kertajaya', area: 'Gubeng / Pusat', lat: -7.2745, lng: 112.7518, sensitivity: 0.56, coastal: false },
  { id: 'Z18', name: 'Jl. Balongsari - Tandes Lor', area: 'Tandes / Barat', lat: -7.2585, lng: 112.6815, sensitivity: 0.76, coastal: false }
];

export const SURABAYA_GREEN_ZONES = [
  { lat: -7.308, lng: 112.808, rx: 95, ry: 165 },
  { lat: -7.282, lng: 112.794, rx: 65, ry: 55 },
  { lat: -7.295, lng: 112.737, rx: 42, ry: 38 },
  { lat: -7.315, lng: 112.678, rx: 85, ry: 65 }
];

export const SURABAYA_MAP_LABELS = [
  { text: 'SELAT MADURA', lat: -7.198, lng: 112.765, size: 28, color: '#0c4a6e' },
  { text: 'SELAT MADURA', lat: -7.275, lng: 112.822, size: 24, color: '#0c4a6e' },
  { text: 'TANJUNG PERAK', lat: -7.208, lng: 112.730, size: 19, color: '#1e293b' },
  { text: 'SURABAYA BARAT', lat: -7.295, lng: 112.660, size: 22, color: '#475569' },
  { text: 'SURABAYA PUSAT', lat: -7.270, lng: 112.732, size: 22, color: '#475569' },
  { text: 'SURABAYA TIMUR', lat: -7.292, lng: 112.796, size: 22, color: '#475569' },
  { text: 'SURABAYA SELATAN', lat: -7.345, lng: 112.725, size: 22, color: '#475569' },
  { text: 'KALI SURABAYA', lat: -7.326, lng: 112.707, size: 16, color: '#0369a1' },
  { text: 'KANAL WONOKROMO', lat: -7.311, lng: 112.768, size: 16, color: '#0369a1' },
  { text: 'KALI MAS', lat: -7.253, lng: 112.735, size: 16, color: '#0369a1' },
  { text: 'KALI PEGIRIAN', lat: -7.224, lng: 112.756, size: 15, color: '#0369a1' },
  { text: 'KALI KREMBANGAN', lat: -7.228, lng: 112.715, size: 15, color: '#0369a1' },
  { text: 'KALI ANAK / GREGES', lat: -7.242, lng: 112.697, size: 14, color: '#0369a1' },
  { text: 'KALIDAMI', lat: -7.278, lng: 112.774, size: 15, color: '#0369a1' },
  { text: 'KALI KEPITING', lat: -7.255, lng: 112.772, size: 15, color: '#0369a1' },
  { text: 'SAL. MULYOREJO', lat: -7.266, lng: 112.796, size: 14, color: '#0369a1' },
  { text: 'SAL. KENJERAN', lat: -7.231, lng: 112.775, size: 15, color: '#0369a1' },
  { text: 'SAL. KEBON AGUNG', lat: -7.342, lng: 112.778, size: 15, color: '#0369a1' },
  { text: 'SAL. RUNGKUT', lat: -7.321, lng: 112.784, size: 15, color: '#0369a1' },
  { text: 'KALI LAMONG', lat: -7.214, lng: 112.656, size: 16, color: '#0369a1' },
  { text: 'KALI SEMEMI', lat: -7.243, lng: 112.656, size: 15, color: '#0369a1' },
  { text: 'SAL. KANDANGAN', lat: -7.263, lng: 112.662, size: 15, color: '#0369a1' }
];

// Geographic coordinates for the 15 river stations in Surabaya
export const SENSOR_GEO_COORDS = {
  'SBY-RIV-01': { lat: -7.3168, lng: 112.7115 },
  'SBY-RIV-02': { lat: -7.3015, lng: 112.7385 },
  'SBY-RIV-03': { lat: -7.2720, lng: 112.7475 },
  'SBY-RIV-04': { lat: -7.2595, lng: 112.7685 },
  'SBY-RIV-05': { lat: -7.2695, lng: 112.7925 },
  'SBY-RIV-06': { lat: -7.2350, lng: 112.7820 },
  'SBY-RIV-07': { lat: -7.2745, lng: 112.7640 },
  'SBY-RIV-08': { lat: -7.2335, lng: 112.7435 },
  'SBY-RIV-09': { lat: -7.2360, lng: 112.7250 },
  'SBY-RIV-10': { lat: -7.2395, lng: 112.7055 },
  'SBY-RIV-11': { lat: -7.3385, lng: 112.7495 },
  'SBY-RIV-12': { lat: -7.3265, lng: 112.7785 },
  'SBY-RIV-13': { lat: -7.2165, lng: 112.6680 },
  'SBY-RIV-14': { lat: -7.2485, lng: 112.6480 },
  'SBY-RIV-15': { lat: -7.2610, lng: 112.6710 }
};

export function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
