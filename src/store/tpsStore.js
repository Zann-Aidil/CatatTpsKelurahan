let mysqlPromise = null;
try {
  mysqlPromise = require('mysql2/promise');
} catch {
  mysqlPromise = null;
}

const dataAwalKontainer = [
  {
    id: 1,
    kode_kontainer: 'TPS-HRJ-01',
    lokasi_tps: 'Pasar Simpang Limun, Harjosari I',
    kode_jenis: 'ARM-10',
    volume_terisi_liter: 8800,
    terakhir_diangkut: '2026-10-16 07:30:00',
    catatan_petugas: 'Sampah lapak sayur pagi meningkat',
  },
  {
    id: 2,
    kode_kontainer: 'TPS-HRJ-02',
    lokasi_tps: 'Jl. Garu II Gang Mawar',
    kode_jenis: 'ORG-06',
    volume_terisi_liter: 4400,
    terakhir_diangkut: '2026-10-17 08:15:00',
    catatan_petugas: 'Residu daun dan ranting warga',
  },
  {
    id: 3,
    kode_kontainer: 'TPS-HRJ-03',
    lokasi_tps: 'Kompleks Ruko Amplas Blok C',
    kode_jenis: 'B3-KCL',
    volume_terisi_liter: 350,
    terakhir_diangkut: '2026-10-15 14:00:00',
    catatan_petugas: 'Baterai bekas dan kemasan bahan kimia rumah tangga',
  },
  {
    id: 4,
    kode_kontainer: 'TPS-HRJ-04',
    lokasi_tps: 'Lapangan Balai Kelurahan Harjosari I',
    kode_jenis: 'ARM-10',
    volume_terisi_liter: 5200,
    terakhir_diangkut: '2026-10-18 06:45:00',
    catatan_petugas: 'Kondisi kontainer stabil setelah pengangkutan pagi',
  },
];

const dataAwalLaporan = [
  {
    id: 1,
    kontainer_id: 1,
    kode_kontainer: 'TPS-HRJ-01',
    lokasi_tps: 'Pasar Simpang Limun, Harjosari I',
    plat_truk: 'BK 8412 XY',
    nama_sopir: 'Syahrul Ramadhan',
    volume_diangkut_liter: 9100,
    waktu_pengosongan: '2026-10-16 07:30:00',
    keterangan: 'Diangkut menuju TPA Terjun',
  },
  {
    id: 2,
    kontainer_id: 2,
    kode_kontainer: 'TPS-HRJ-02',
    lokasi_tps: 'Jl. Garu II Gang Mawar',
    plat_truk: 'BK 8109 AA',
    nama_sopir: 'Mhd. Irfan',
    volume_diangkut_liter: 4800,
    waktu_pengosongan: '2026-10-17 08:15:00',
    keterangan: 'Dibawa ke unit kompos kecamatan',
  },
  {
    id: 3,
    kontainer_id: 4,
    kode_kontainer: 'TPS-HRJ-04',
    lokasi_tps: 'Lapangan Balai Kelurahan Harjosari I',
    plat_truk: 'BK 8412 XY',
    nama_sopir: 'Syahrul Ramadhan',
    volume_diangkut_liter: 7600,
    waktu_pengosongan: '2026-10-18 06:45:00',
    keterangan: 'Pengosongan rutin shift pagi',
  },
];

function buatTpsStore(opsi = {}) {
  const gunakanMemoriSaja = Boolean(opsi.memoriSaja);
  let pool = null;
  let modeAktif = 'memori';
  let sudahCobaDb = false;

  let memoriKontainer = dataAwalKontainer.map((item) => ({ ...item }));
  let memoriLaporan = dataAwalLaporan.map((item) => ({ ...item }));
  let urutanKontainer = 5;
  let urutanLaporan = 4;

  async function inisialisasiDb() {
    if (sudahCobaDb) {
      return pool;
    }
    sudahCobaDb = true;

    if (gunakanMemoriSaja || !mysqlPromise) {
      modeAktif = 'memori';
      return null;
    }

    try {
      const kandidatPool = mysqlPromise.createPool({
        host: process.env.TPS_DB_HOST || '127.0.0.1',
        port: Number(process.env.TPS_DB_PORT || 3306),
        database: process.env.TPS_DB_NAME || 'db_tps_kelurahan',
        user: process.env.TPS_DB_USER || 'root',
        password: process.env.TPS_DB_PASS || '',
        waitForConnections: true,
        connectionLimit: 5,
        connectTimeout: 1500,
      });
      await kandidatPool.query('SELECT 1');
      pool = kandidatPool;
      modeAktif = 'mysql';
      return pool;
    } catch {
      pool = null;
      modeAktif = 'memori';
      return null;
    }
  }

  async function ambilSemuaKontainer() {
    const db = await inisialisasiDb();
    if (db) {
      const [rows] = await db.query('SELECT * FROM kontainer_tps ORDER BY id ASC');
      return rows;
    }
    return memoriKontainer.map((item) => ({ ...item }));
  }

  async function ambilKontainerById(id) {
    const numId = Number(id);
    const db = await inisialisasiDb();
    if (db) {
      const [rows] = await db.query('SELECT * FROM kontainer_tps WHERE id = ?', [numId]);
      return rows[0] || null;
    }
    const ketemu = memoriKontainer.find((item) => item.id === numId);
    return ketemu ? { ...ketemu } : null;
  }

  async function tambahKontainer({
    kode_kontainer,
    lokasi_tps,
    kode_jenis,
    volume_terisi_liter = 0,
    catatan_petugas = '',
  }) {
    const kodeBersih = String(kode_kontainer || '').trim().toUpperCase();
    const db = await inisialisasiDb();
    if (db) {
      const [hasil] = await db.query(
        `INSERT INTO kontainer_tps (kode_kontainer, lokasi_tps, kode_jenis, volume_terisi_liter, catatan_petugas)
         VALUES (?, ?, ?, ?, ?)`,
        [kodeBersih, lokasi_tps.trim(), kode_jenis.trim().toUpperCase(), Number(volume_terisi_liter), catatan_petugas.trim()]
      );
      return ambilKontainerById(hasil.insertId);
    }

    if (memoriKontainer.some((item) => item.kode_kontainer === kodeBersih)) {
      const err = new Error('Kode kontainer sudah terdaftar.');
      err.code = 'DUPLIKAT';
      throw err;
    }

    const baru = {
      id: urutanKontainer++,
      kode_kontainer: kodeBersih,
      lokasi_tps: lokasi_tps.trim(),
      kode_jenis: kode_jenis.trim().toUpperCase(),
      volume_terisi_liter: Number(volume_terisi_liter),
      terakhir_diangkut: null,
      catatan_petugas: catatan_petugas.trim(),
    };
    memoriKontainer.push(baru);
    return { ...baru };
  }

  async function perbaruiVolumeKontainer(id, volumeLiter, catatanPetugas) {
    const numId = Number(id);
    const volumeBaru = Number(volumeLiter);
    const db = await inisialisasiDb();
    if (db) {
      const [res] = await db.query(
        'UPDATE kontainer_tps SET volume_terisi_liter = ?, catatan_petugas = ? WHERE id = ?',
        [volumeBaru, catatanPetugas !== undefined ? String(catatanPetugas).trim() : null, numId]
      );
      if (res.affectedRows === 0) {
        return null;
      }
      return ambilKontainerById(numId);
    }

    const indeks = memoriKontainer.findIndex((item) => item.id === numId);
    if (indeks === -1) {
      return null;
    }
    memoriKontainer[indeks] = {
      ...memoriKontainer[indeks],
      volume_terisi_liter: volumeBaru,
      catatan_petugas:
        catatanPetugas !== undefined
          ? String(catatanPetugas).trim()
          : memoriKontainer[indeks].catatan_petugas,
    };
    return { ...memoriKontainer[indeks] };
  }

  async function hapusKontainer(id) {
    const numId = Number(id);
    const db = await inisialisasiDb();
    if (db) {
      const [res] = await db.query('DELETE FROM kontainer_tps WHERE id = ?', [numId]);
      return res.affectedRows > 0;
    }

    const panjangAwal = memoriKontainer.length;
    memoriKontainer = memoriKontainer.filter((item) => item.id !== numId);
    if (memoriKontainer.length < panjangAwal) {
      memoriLaporan = memoriLaporan.filter((lap) => lap.kontainer_id !== numId);
      return true;
    }
    return false;
  }

  async function ambilSemuaLaporan() {
    const db = await inisialisasiDb();
    if (db) {
      const [rows] = await db.query(
        `SELECT lp.*, kt.kode_kontainer, kt.lokasi_tps
         FROM laporan_pengosongan lp
         JOIN kontainer_tps kt ON kt.id = lp.kontainer_id
         ORDER BY lp.waktu_pengosongan DESC, lp.id DESC`
      );
      return rows;
    }
    return [...memoriLaporan]
      .sort((a, b) => b.id - a.id)
      .map((item) => ({ ...item }));
  }

  async function catatPengosongan({
    kontainerId,
    platTruk,
    namaSopir,
    waktuPengosongan,
    keterangan = '',
  }) {
    const numId = Number(kontainerId);
    const kontainer = await ambilKontainerById(numId);
    if (!kontainer) {
      return null;
    }

    const volumeDiangkut = Number(kontainer.volume_terisi_liter);
    const waktu = waktuPengosongan || new Date().toISOString().slice(0, 19).replace('T', ' ');
    const db = await inisialisasiDb();

    if (db) {
      const conn = await db.getConnection();
      try {
        await conn.beginTransaction();
        const [ins] = await conn.query(
          `INSERT INTO laporan_pengosongan (kontainer_id, plat_truk, nama_sopir, volume_diangkut_liter, waktu_pengosongan, keterangan)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [numId, platTruk.trim().toUpperCase(), namaSopir.trim(), volumeDiangkut, waktu, keterangan.trim()]
        );
        await conn.query(
          `UPDATE kontainer_tps SET volume_terisi_liter = 0, terakhir_diangkut = ?, catatan_petugas = ? WHERE id = ?`,
          [waktu, `Dikosongkan oleh truk ${platTruk.trim().toUpperCase()}`, numId]
        );
        await conn.commit();
        const [rows] = await db.query(
          `SELECT lp.*, kt.kode_kontainer, kt.lokasi_tps
           FROM laporan_pengosongan lp
           JOIN kontainer_tps kt ON kt.id = lp.kontainer_id
           WHERE lp.id = ?`,
          [ins.insertId]
        );
        return rows[0];
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }
    }

    const laporanBaru = {
      id: urutanLaporan++,
      kontainer_id: numId,
      kode_kontainer: kontainer.kode_kontainer,
      lokasi_tps: kontainer.lokasi_tps,
      plat_truk: platTruk.trim().toUpperCase(),
      nama_sopir: namaSopir.trim(),
      volume_diangkut_liter: volumeDiangkut,
      waktu_pengosongan: waktu,
      keterangan: keterangan.trim(),
    };
    memoriLaporan.push(laporanBaru);

    const indeks = memoriKontainer.findIndex((item) => item.id === numId);
    if (indeks !== -1) {
      memoriKontainer[indeks] = {
        ...memoriKontainer[indeks],
        volume_terisi_liter: 0,
        terakhir_diangkut: waktu,
        catatan_petugas: `Dikosongkan oleh truk ${laporanBaru.plat_truk}`,
      };
    }

    return { ...laporanBaru };
  }

  async function hapusLaporan(id) {
    const numId = Number(id);
    const db = await inisialisasiDb();
    if (db) {
      const [res] = await db.query('DELETE FROM laporan_pengosongan WHERE id = ?', [numId]);
      return res.affectedRows > 0;
    }

    const panjangAwal = memoriLaporan.length;
    memoriLaporan = memoriLaporan.filter((item) => item.id !== numId);
    return memoriLaporan.length < panjangAwal;
  }

  async function cekModePenyimpanan() {
    await inisialisasiDb();
    return modeAktif;
  }

  return {
    ambilSemuaKontainer,
    ambilKontainerById,
    tambahKontainer,
    perbaruiVolumeKontainer,
    hapusKontainer,
    ambilSemuaLaporan,
    catatPengosongan,
    hapusLaporan,
    cekModePenyimpanan,
  };
}

module.exports = {
  buatTpsStore,
};
