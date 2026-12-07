# ALIRVANCE — Surabaya River & Flood Early Warning System

**ALIRVANCE** adalah prototipe sistem pemantauan tinggi muka air sungai, pelaporan banjir warga, dan koordinasi penanganan petugas di Kota Surabaya.

> **Catatan:** Data sensor, bobot rute evakuasi, proyeksi banjir, serta mekanisme eskalasi darurat 112 pada prototipe ini bersifat simulasi dan tidak ditujukan sebagai informasi darurat atau rujukan lalu lintas langsung.

---

## Fitur Utama

* **Portal Warga:** Pemantauan status sungai interaktif (2D/3D), pengiriman laporan genangan dengan lampiran foto, pencarian rute menuju posko terdekat, serta pemantauan riwayat laporan dan eskalasi 112.
* **Portal Petugas:** Penerimaan tugas inspeksi lapangan, pembaruan progres penanganan, dan unggah dokumentasi kondisi lapangan.
* **Portal Admin:** Pemantauan menyeluruh pos sungai dan ambang batas siaga, simulasi kenaikan muka air, pengelolaan antrean laporan warga, serta penugasan petugas.

---

## Menjalankan Aplikasi

1. **Prasyarat:** Pasang **Python 3.10+** (jika memakai Firebase Firestore) atau **Python 3.9+** (jika hanya memakai SQLite lokal).
2. Buka terminal di dalam folder proyek (`alirvance/`).
3. Jalankan server lokal:
   ```bash
   python server.py
