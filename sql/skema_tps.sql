CREATE DATABASE IF NOT EXISTS db_tps_kelurahan
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_tps_kelurahan;

CREATE TABLE IF NOT EXISTS kontainer_tps (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode_kontainer VARCHAR(24) NOT NULL UNIQUE,
  lokasi_tps VARCHAR(140) NOT NULL,
  kode_jenis VARCHAR(16) NOT NULL,
  volume_terisi_liter INT NOT NULL DEFAULT 0,
  terakhir_diangkut DATETIME DEFAULT NULL,
  catatan_petugas VARCHAR(200) DEFAULT NULL,
  diperbarui_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS laporan_pengosongan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kontainer_id INT NOT NULL,
  plat_truk VARCHAR(20) NOT NULL,
  nama_sopir VARCHAR(80) NOT NULL,
  volume_diangkut_liter INT NOT NULL,
  waktu_pengosongan DATETIME NOT NULL,
  keterangan VARCHAR(200) DEFAULT NULL,
  CONSTRAINT fk_laporan_kontainer
    FOREIGN KEY (kontainer_id) REFERENCES kontainer_tps(id)
    ON DELETE CASCADE
);

INSERT INTO kontainer_tps (
  kode_kontainer,
  lokasi_tps,
  kode_jenis,
  volume_terisi_liter,
  terakhir_diangkut,
  catatan_petugas
) VALUES
  ('TPS-HRJ-01', 'Pasar Simpang Limun, Harjosari I', 'ARM-10', 8800, '2026-10-16 07:30:00', 'Sampah lapak sayur pagi meningkat'),
  ('TPS-HRJ-02', 'Jl. Garu II Gang Mawar', 'ORG-06', 4400, '2026-10-17 08:15:00', 'Residu daun dan ranting warga'),
  ('TPS-HRJ-03', 'Kompleks Ruko Amplas Blok C', 'B3-KCL', 350, '2026-10-15 14:00:00', 'Baterai bekas dan kemasan bahan kimia rumah tangga'),
  ('TPS-HRJ-04', 'Lapangan Balai Kelurahan Harjosari I', 'ARM-10', 5200, '2026-10-18 06:45:00', 'Kondisi kontainer stabil setelah pengangkutan pagi');

INSERT INTO laporan_pengosongan (
  kontainer_id,
  plat_truk,
  nama_sopir,
  volume_diangkut_liter,
  waktu_pengosongan,
  keterangan
) VALUES
  (1, 'BK 8412 XY', 'Syahrul Ramadhan', 9100, '2026-10-16 07:30:00', 'Diangkut menuju TPA Terjun'),
  (2, 'BK 8109 AA', 'Mhd. Irfan', 4800, '2026-10-17 08:15:00', 'Dibawa ke unit kompos kecamatan'),
  (4, 'BK 8412 XY', 'Syahrul Ramadhan', 7600, '2026-10-18 06:45:00', 'Pengosongan rutin shift pagi');
