/**
 * Application constants, demo accounts, initial sensor/report seed data, and UI titles.
 */

export const DEMO_ACCOUNTS = {
  'warga@alirvance.demo': { pass: 'Warga123!', role: 'warga', name: 'Ibu Ratna Sari' },
  'admin@alirvance.demo': { pass: 'Admin123!', role: 'admin', name: 'Command Center 112 Surabaya' },
  'petugas@alirvance.demo': { pass: 'Petugas123!', role: 'petugas', name: 'Pak Hendro Prasetyo' }
};

export const SESSION_KEY = 'alirvance_surabaya_session_v1';
export const DATA_KEY = 'alirvance_surabaya_river_data_v1';

export const ADMIN_TITLES = {
  overview: 'Monitoring Sungai',
  map3d: 'Peta 3D',
  flood: 'Prediksi TMA & Uji',
  drainage: '3D Pintu Air',
  sensor: '15 Sungai & Rawan',
  laporan: 'Laporan & 112',
  petugas: 'Petugas',
  pengaturan: 'Reset Data'
};

export const INITIAL_DATA = {
  selectedSensorId: 'SBY-RIV-02',
  thresholds: { waspada: 180, siaga: 220, bahaya: 250 },
  sensors: [
    {
      id: 'SBY-RIV-01',
      label: 'Pos Gunungsari',
      name: 'Bendung Gunungsari',
      river: 'Kali Surabaya',
      location: 'Gunungsari / Karangpilang',
      dim: '18 x 2.8 m',
      density: 'Padat Penduduk',
      isCrowded: true,
      floodZoneInfo: 'Rawan: Bantaran Gunungsari & Ketintang.',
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
      location: 'Wonokromo / Jagir',
      dim: '22 x 2.8 m',
      density: 'Ramai / Protokol',
      isCrowded: true,
      floodZoneInfo: 'Rawan: Simpang Wonokromo, Ngagel & Bratang.',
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
      river: 'Kalimas',
      location: 'Gubeng / Kertajaya',
      dim: '16 x 2.8 m',
      density: 'Ramai / Protokol',
      isCrowded: true,
      floodZoneInfo: 'Rawan: Kertajaya, Dharmahusada & Gubeng.',
      waterLevel: 154,
      rate: 1.5,
      online: true,
      coords: [1.8, -2.8],
      history: [142, 144, 145, 143, 146, 148, 147, 150, 158, 151, 152, 153, 153, 154]
    },
    {
      id: 'SBY-RIV-04',
      label: 'Pos Kali Kepiting',
      name: 'Pos Kali Kepiting',
      river: 'Kali Kepiting',
      location: 'Pacar Kembang / Tambaksari',
      dim: '14 x 2.6 m',
      density: 'Padat Penduduk',
      isCrowded: true,
      floodZoneInfo: 'Rawan: Pacar Kembang & Ploso.',
      waterLevel: 152,
      rate: 1.8,
      online: true,
      coords: [4.2, -2.2],
      history: [138, 140, 141, 142, 144, 145, 146, 148, 155, 149, 150, 151, 151, 152]
    },
    {
      id: 'SBY-RIV-05',
      label: 'Pos Mulyorejo',
      name: 'Pos Mulyorejo',
      river: 'Saluran Mulyorejo',
      location: 'Mulyosari / Kalisari',
      dim: '16 x 2.8 m',
      density: 'Padat Penduduk',
      isCrowded: true,
      floodZoneInfo: 'Rawan: Mulyosari & Kalisari.',
      waterLevel: 148,
      rate: 1.2,
      online: true,
      coords: [6.8, -1.5],
      history: [136, 137, 139, 140, 141, 142, 143, 144, 150, 145, 146, 147, 148, 148]
    },
    {
      id: 'SBY-RIV-06',
      label: 'Pos Kenjeran',
      name: 'Pos Kenjeran',
      river: 'Saluran Kenjeran',
      location: 'Kenjeran / Bulak',
      dim: '15 x 2.6 m',
      density: 'Pesisir & Padat',
      isCrowded: true,
      floodZoneInfo: 'Rawan: Kenjeran & Kedung Cowek.',
      waterLevel: 156,
      rate: 2.1,
      online: true,
      coords: [5.6, -5.2],
      history: [142, 144, 146, 147, 149, 150, 151, 152, 159, 153, 154, 155, 156, 156]
    },
    {
      id: 'SBY-RIV-07',
      label: 'Pos Kalidami',
      name: 'Pos Kalidami',
      river: 'Kalidami',
      location: 'Mojo / Gubeng',
      dim: '12 x 2.5 m',
      density: 'Padat Penduduk',
      isCrowded: true,
      floodZoneInfo: 'Rawan: Dharmawangsa & Mojo.',
      waterLevel: 149,
      rate: 1.6,
      online: true,
      coords: [3.4, -1.2],
      history: [135, 137, 138, 140, 141, 142, 143, 145, 151, 146, 147, 148, 149, 149]
    },
    {
      id: 'SBY-RIV-08',
      label: 'Pos Pegirian',
      name: 'Pos Kali Pegirian',
      river: 'Kali Pegirian',
      location: 'Nyamplungan / Semampir',
      dim: '16 x 2.8 m',
      density: 'Padat & Pasar',
      isCrowded: true,
      floodZoneInfo: 'Rawan: Wonokusumo & Ampel.',
      waterLevel: 182,
      rate: 3.1,
      online: true,
      coords: [3.2, -5.8],
      history: [150, 154, 158, 160, 163, 166, 169, 172, 185, 175, 177, 179, 181, 182]
    },
    {
      id: 'SBY-RIV-09',
      label: 'Pos Krembangan',
      name: 'Pos Kali Krembangan',
      river: 'Kali Krembangan',
      location: 'Krembangan / Dupak',
      dim: '15 x 2.8 m',
      density: 'Ramai / Pelabuhan',
      isCrowded: true,
      floodZoneInfo: 'Rawan: Krembangan & Perak Barat.',
      waterLevel: 158,
      rate: 2.2,
      online: true,
      coords: [1.2, -6.2],
      history: [145, 147, 149, 150, 152, 151, 153, 154, 161, 155, 156, 157, 157, 158]
    },
    {
      id: 'SBY-RIV-10',
      label: 'Pos Kali Anak',
      name: 'Pos Kali Anak',
      river: 'Kali Anak',
      location: 'Gadukan / Asemrowo',
      dim: '14 x 2.6 m',
      density: 'Industri & Gudang',
      isCrowded: false,
      floodZoneInfo: 'Rawan: Dupak Bandarejo & Asemrowo.',
      waterLevel: 151,
      rate: 1.9,
      online: true,
      coords: [-1.4, -5.8],
      history: [139, 140, 142, 143, 144, 145, 146, 148, 154, 149, 150, 150, 151, 151]
    },
    {
      id: 'SBY-RIV-11',
      label: 'Pos Kebon Agung',
      name: 'Pos Kebon Agung',
      river: 'Saluran Kebon Agung',
      location: 'Rungkut Menanggal',
      dim: '14 x 2.6 m',
      density: 'Padat Penduduk',
      isCrowded: true,
      floodZoneInfo: 'Rawan: Rungkut Menanggal & Gunung Anyar.',
      waterLevel: 141,
      rate: 1.1,
      online: true,
      coords: [2.6, 5.4],
      history: [131, 132, 133, 134, 135, 136, 137, 138, 144, 139, 140, 140, 141, 141]
    },
    {
      id: 'SBY-RIV-12',
      label: 'Pos Rungkut',
      name: 'Pos Saluran Rungkut',
      river: 'Saluran Rungkut',
      location: 'Rungkut / Pandugo',
      dim: '18 x 2.8 m',
      density: 'Industri & MERR',
      isCrowded: true,
      floodZoneInfo: 'Rawan: Rungkut Industri & Pandugo.',
      waterLevel: 144,
      rate: 1.4,
      online: true,
      coords: [5.8, 3.6],
      history: [132, 133, 135, 136, 137, 138, 139, 140, 147, 141, 142, 143, 144, 144]
    },
    {
      id: 'SBY-RIV-13',
      label: 'Pos Kali Lamong',
      name: 'Pos Kali Lamong',
      river: 'Kali Lamong',
      location: 'Tambak Osowilangun',
      dim: '24 x 3.0 m',
      density: 'Tambak & Perbatasan',
      isCrowded: false,
      floodZoneInfo: 'Rawan: Sumberejo, Pakal & Romokalisari.',
      waterLevel: 224,
      rate: 4.5,
      online: true,
      coords: [-8.6, -5.4],
      history: [176, 180, 184, 188, 192, 196, 200, 205, 228, 210, 214, 218, 221, 224]
    },
    {
      id: 'SBY-RIV-14',
      label: 'Pos Sememi',
      name: 'Pos Kali Sememi',
      river: 'Kali Sememi',
      location: 'Benowo / Sememi',
      dim: '14 x 2.6 m',
      density: 'Padat Penduduk',
      isCrowded: true,
      floodZoneInfo: 'Rawan: Sememi & Pakal.',
      waterLevel: 155,
      rate: 2.0,
      online: true,
      coords: [-8.2, -1.8],
      history: [141, 143, 144, 146, 147, 149, 150, 151, 158, 152, 153, 154, 155, 155]
    },
    {
      id: 'SBY-RIV-15',
      label: 'Pos Kandangan',
      name: 'Pos Kandangan',
      river: 'Saluran Kandangan',
      location: 'Kandangan / Manukan',
      dim: '15 x 2.6 m',
      density: 'Padat Penduduk',
      isCrowded: true,
      floodZoneInfo: 'Rawan: Manukan & Balongsari.',
      waterLevel: 160,
      rate: 2.5,
      online: true,
      coords: [-6.8, 1.4],
      history: [142, 144, 146, 148, 150, 152, 154, 156, 163, 157, 158, 159, 160, 160]
    }
  ],
  reports: [
    {
      id: 'BJR-301',
      reporter: 'Ibu Ratna Sari',
      location: 'Wonokromo / Jagir',
      density: 'Ramai / Protokol',
      isCrowded: true,
      category: '30-50 cm',
      desc: 'Genangan jalan raya.',
      status: 'Damkar Meluncur',
      time: '13:10 WIB',
      photo: ''
    },
    {
      id: 'BJR-302',
      reporter: 'Bapak Budi Santoso',
      location: 'Osowilangun / Kali Lamong',
      density: 'Padat Penduduk',
      isCrowded: true,
      category: 'Luapan Sungai',
      desc: 'Air kiriman hulu naik.',
      status: 'Baru',
      time: '13:25 WIB',
      photo: ''
    }
  ],
  damkarDispatches: [
    {
      id: 'DMK-112-09',
      reporter: 'Ibu Ratna Sari',
      phone: '0812-3456-7890',
      location: 'Wonokromo / Jagir',
      rayon: 'Rayon IV Wonokromo (+-5 mnt)',
      unit: 'Pompa Portable + Lalin',
      notes: 'Lalu lintas padat.',
      status: 'Unit Meluncur',
      time: '13:15 WIB'
    }
  ],
  officerTasks: [
    {
      id: 'TGS-01',
      title: 'Pintu Air Jagir',
      location: 'Wonokromo',
      priority: 'Tinggi',
      status: 'Menunggu',
      desc: 'Pantau TMA Jagir.'
    },
    {
      id: 'TGS-02',
      title: 'Saringan Gunungsari',
      location: 'Kali Surabaya',
      priority: 'Sedang',
      status: 'Menunggu',
      desc: 'Bersihkan sampah saringan.'
    },
    {
      id: 'TGS-03',
      title: 'Pompa Kali Lamong',
      location: 'Surabaya Barat',
      priority: 'Tinggi',
      status: 'Menunggu',
      desc: 'Siaga pompa Kali Lamong.'
    }
  ],
  completedInspections: [
    {
      id: 'TGS-00',
      title: 'Pintu Air Gubeng',
      location: 'Kalimas',
      trash: 'Pintu Air Dibuka',
      larvae: 'Aman',
      time: '09:30 WIB',
      note: 'Aliran lancar.'
    }
  ],
  activities: [
    { id: 'ACT-01', type: '112', detail: 'DMK-112-09 - Wonokromo / Jagir', time: '13:15 WIB' },
    { id: 'ACT-02', type: 'Lapor', detail: 'BJR-302 - Osowilangun / Kali Lamong', time: '13:25 WIB' }
  ]
};
