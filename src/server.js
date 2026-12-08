const path = require('node:path');
const express = require('express');
const { buatTpsStore } = require('./store/tpsStore');
const {
  daftarKodeKontainerResmi,
  perkayaDataKontainer,
  terjemahkanKodeKontainer,
} = require('./utils/polaKontainerTps');

function buatAplikasi(opsi = {}) {
  const app = express();
  const store = buatTpsStore({ memoriSaja: opsi.memoriSaja });
  const kodeResmi = new Set(daftarKodeKontainerResmi().map((item) => item.kode_jenis));

  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ galat: 'Format JSON pada isi permintaan tidak valid.' });
    }
    return next(err);
  });

  app.get('/api/kesehatan', async (_req, res) => {
    const mode = await store.cekModePenyimpanan();
    res.json({
      status: 'aktif',
      mode_penyimpanan: mode,
      pola_kode: daftarKodeKontainerResmi(),
    });
  });

  app.get('/api/kontainer', async (req, res, next) => {
    try {
      const baris = await store.ambilSemuaKontainer();
      let hasil = baris.map(perkayaDataKontainer);

      const filterStatus = String(req.query.status || '').trim();
      if (filterStatus !== '') {
        hasil = hasil.filter((item) => item.status_ambang === filterStatus);
      }

      const mode = await store.cekModePenyimpanan();
      res.json({ mode_penyimpanan: mode, data: hasil });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/kontainer', async (req, res, next) => {
    try {
      const {
        kode_kontainer,
        lokasi_tps,
        kode_jenis,
        volume_terisi_liter = 0,
        catatan_petugas = '',
      } = req.body || {};

      if (!kode_kontainer || String(kode_kontainer).trim().length < 4) {
        return res.status(400).json({ galat: 'Kode kontainer wajib diisi minimal 4 karakter.' });
      }
      if (!lokasi_tps || String(lokasi_tps).trim().length < 5) {
        return res.status(400).json({ galat: 'Lokasi TPS wajib diisi minimal 5 karakter.' });
      }

      const jenisUpper = String(kode_jenis || '').trim().toUpperCase();
      if (!kodeResmi.has(jenisUpper)) {
        return res.status(400).json({ galat: 'Kode jenis kontainer harus ARM-10, ORG-06, atau B3-KCL.' });
      }

      const infoJenis = terjemahkanKodeKontainer(jenisUpper);
      const volumeAngka = Number(volume_terisi_liter);
      if (!Number.isFinite(volumeAngka) || volumeAngka < 0 || volumeAngka > infoJenis.kapasitas_maks_liter) {
        return res.status(400).json({
          galat: `Volume terisi harus antara 0 sampai ${infoJenis.kapasitas_maks_liter} liter.`,
        });
      }

      const tersimpan = await store.tambahKontainer({
        kode_kontainer,
        lokasi_tps,
        kode_jenis: jenisUpper,
        volume_terisi_liter: volumeAngka,
        catatan_petugas,
      });
      return res.status(201).json({ data: perkayaDataKontainer(tersimpan) });
    } catch (err) {
      if (err.code === 'DUPLIKAT' || err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ galat: 'Kode kontainer sudah terdaftar.' });
      }
      return next(err);
    }
  });

  app.patch('/api/kontainer/:id/isi', async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ galat: 'ID kontainer tidak valid.' });
      }

      const ada = await store.ambilKontainerById(id);
      if (!ada) {
        return res.status(404).json({ galat: 'Kontainer TPS tidak ditemukan.' });
      }

      const infoJenis = terjemahkanKodeKontainer(ada.kode_jenis);
      const volumeAngka = Number(req.body?.volume_terisi_liter);
      if (!Number.isFinite(volumeAngka) || volumeAngka < 0 || volumeAngka > infoJenis.kapasitas_maks_liter) {
        return res.status(400).json({
          galat: `Volume terisi untuk ${infoJenis.kode_jenis} harus di antara 0 dan ${infoJenis.kapasitas_maks_liter} liter.`,
        });
      }

      const diperbarui = await store.perbaruiVolumeKontainer(
        id,
        volumeAngka,
        req.body?.catatan_petugas
      );
      return res.json({ data: perkayaDataKontainer(diperbarui) });
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/kontainer/:id/kosongkan', async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ galat: 'ID kontainer tidak valid.' });
      }

      const { plat_truk, nama_sopir, waktu_pengosongan, keterangan = '' } = req.body || {};
      if (!plat_truk || String(plat_truk).trim().length < 4) {
        return res.status(400).json({ galat: 'Nomor plat truk armroll wajib diisi.' });
      }
      if (!nama_sopir || String(nama_sopir).trim().length < 3) {
        return res.status(400).json({ galat: 'Nama sopir pengangkut wajib diisi.' });
      }

      const laporan = await store.catatPengosongan({
        kontainerId: id,
        platTruk: plat_truk,
        namaSopir: nama_sopir,
        waktuPengosongan: waktu_pengosongan,
        keterangan,
      });

      if (!laporan) {
        return res.status(404).json({ galat: 'Kontainer TPS tidak ditemukan.' });
      }

      const kontainerTerbaru = await store.ambilKontainerById(id);
      return res.status(201).json({
        laporan,
        kontainer: perkayaDataKontainer(kontainerTerbaru),
      });
    } catch (err) {
      return next(err);
    }
  });

  app.delete('/api/kontainer/:id', async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ galat: 'ID kontainer tidak valid.' });
      }
      const terhapus = await store.hapusKontainer(id);
      if (!terhapus) {
        return res.status(404).json({ galat: 'Kontainer TPS tidak ditemukan.' });
      }
      return res.json({ terhapus: true });
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/pengosongan', async (_req, res, next) => {
    try {
      const daftar = await store.ambilSemuaLaporan();
      res.json({ data: daftar });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/pengosongan/:id', async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ galat: 'ID laporan tidak valid.' });
      }
      const terhapus = await store.hapusLaporan(id);
      if (!terhapus) {
        return res.status(404).json({ galat: 'Laporan pengosongan tidak ditemukan.' });
      }
      return res.json({ terhapus: true });
    } catch (err) {
      return next(err);
    }
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ galat: 'Terjadi gangguan pada layanan pencatatan TPS.' });
  });

  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const app = buatAplikasi();
  app.listen(port, () => {
    console.log(`Server Catat TPS Kelurahan berjalan di http://localhost:${port}`);
  });
}

module.exports = {
  buatAplikasi,
};
