# Catat TPS Kelurahan

Aplikasi web dan REST API berbasis Node.js, Express, dan MySQL untuk mencatat kapasitas kontainer Tempat Pembuangan Sementara (TPS) tingkat kelurahan serta laporan pengosongan truk armroll. Kode jenis kontainer pada database (`ARM-10`, `ORG-06`, `B3-KCL`) diterjemahkan menjadi kapasitas maksimal dalam liter, armada penjemput, persentase isi otomatis, dan status ambang angkut (`Normal`, `Siap Angkut`, `Penuh Kritis`).

## Tumpukan Teknologi

- Node.js dan Express untuk layanan REST API serta berkas statis
- MySQL 8.0 melalui `mysql2` dengan cadangan memori lokal otomatis saat database luring
- HTML5, CSS3 responsif, dan Vanilla JavaScript pada sisi klien
- Uji unit bawaan `node:test`, koleksi Postman, `Dockerfile`, dan `docker-compose.yml`

## Struktur Tabel dan Modul

| Berkas / Tabel | Kegunaan |
| --- | --- |
| `kontainer_tps` | Menyimpan kode kontainer, lokasi TPS, kode jenis wadah, volume terisi liter, waktu angkut terakhir, dan catatan petugas |
| `laporan_pengosongan` | Menyimpan riwayat truk pengangkut, nomor polisi, nama sopir, volume diangkut, dan waktu pengosongan |
| `src/utils/polaKontainerTps.js` | Menerjemahkan `ARM-10`, `ORG-06`, dan `B3-KCL` menjadi kapasitas maksimal, persentase isi, dan ambang angkut |
| `src/store/tpsStore.js` | Akses CRUD MySQL dengan peralihan otomatis ke penyimpanan memori lokal saat MySQL tidak aktif |
| `src/server.js` | Titik masuk Express untuk API `/api/kontainer`, `/api/pengosongan`, dan penyajian antarmuka web |
| `tests/polaKontainerTps.test.js` | Pengujian unit fungsi penerjemah kapasitas kontainer dan penyimpanan memori lokal |

## Cara Menjalankan Lokal

1. Pasang dependensi Node.js:

```bash
npm install
```

2. Opsional: impor `sql/skema_tps.sql` ke MySQL lalu atur `TPS_DB_HOST`, `TPS_DB_NAME`, `TPS_DB_USER`, dan `TPS_DB_PASS`. Jika MySQL tidak dijalankan, aplikasi tetap berjalan normal memakai data memori awal.

3. Jalankan server Express dan uji unit:

```bash
npm start
npm test
```

4. Buka `http://localhost:3000` di peramban, atau jalankan bersama MySQL menggunakan `docker compose up --build`.

## Lisensi

Proyek ini menggunakan [MIT License](LICENSE), hak cipta (c) 2026 Fauzan Aidil Luthfi.
