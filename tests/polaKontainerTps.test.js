const test = require('node:test');
const assert = require('node:assert/strict');
const {
  terjemahkanKodeKontainer,
  tentukanStatusAmbang,
  hitungPersenIsi,
  perkayaDataKontainer,
} = require('../src/utils/polaKontainerTps');
const { buatTpsStore } = require('../src/store/tpsStore');

test('terjemahkanKodeKontainer memetakan ARM-10, ORG-06, dan B3-KCL ke kapasitas maksimal yang tepat', () => {
  const arm = terjemahkanKodeKontainer('ARM-10');
  assert.equal(arm.kapasitas_maks_liter, 10000);
  assert.equal(arm.armada_penjemput, 'Truk Armroll Hidrolik');

  const org = terjemahkanKodeKontainer('org-06');
  assert.equal(org.kapasitas_maks_liter, 6000);

  const b3 = terjemahkanKodeKontainer('B3-KCL');
  assert.equal(b3.kapasitas_maks_liter, 500);
});

test('hitungPersenIsi dan tentukanStatusAmbang menghasilkan status Normal, Siap Angkut, dan Penuh Kritis', () => {
  assert.equal(hitungPersenIsi(5200, 10000), 52);
  assert.equal(tentukanStatusAmbang(52), 'Normal');

  assert.equal(hitungPersenIsi(4400, 6000), 73);
  assert.equal(tentukanStatusAmbang(73), 'Siap Angkut');

  assert.equal(hitungPersenIsi(8800, 10000), 88);
  assert.equal(tentukanStatusAmbang(88), 'Penuh Kritis');

  assert.equal(hitungPersenIsi(0, 10000), 0);
  assert.equal(hitungPersenIsi(12000, 10000), 100);
});

test('perkayaDataKontainer menghitung sisa kapasitas dan status ambang dari baris database', () => {
  const hasil = perkayaDataKontainer({
    id: 3,
    kode_kontainer: 'TPS-HRJ-03',
    lokasi_tps: 'Kompleks Ruko Amplas Blok C',
    kode_jenis: 'B3-KCL',
    volume_terisi_liter: 450,
  });

  assert.equal(hasil.kapasitas_maks_liter, 500);
  assert.equal(hasil.persen_isi, 90);
  assert.equal(hasil.sisa_kapasitas_liter, 50);
  assert.equal(hasil.status_ambang, 'Penuh Kritis');
});

test('tpsStore mode memori melakukan CRUD dan mengatur ulang volume menjadi 0 saat pengosongan dicatat', async () => {
  const store = buatTpsStore({ memoriSaja: true });
  const awal = await store.ambilSemuaKontainer();
  assert.equal(awal.length, 4);

  const baru = await store.tambahKontainer({
    kode_kontainer: 'TPS-HRJ-09',
    lokasi_tps: 'Jl. Panglima Denai',
    kode_jenis: 'ORG-06',
    volume_terisi_liter: 4500,
    catatan_petugas: 'Uji unit',
  });
  assert.equal(baru.kode_kontainer, 'TPS-HRJ-09');

  const laporan = await store.catatPengosongan({
    kontainerId: baru.id,
    platTruk: 'BK 9001 LU',
    namaSopir: 'Hadi Pranoto',
    keterangan: 'Pengosongan uji unit',
  });
  assert.equal(laporan.volume_diangkut_liter, 4500);

  const setelahKosong = await store.ambilKontainerById(baru.id);
  assert.equal(setelahKosong.volume_terisi_liter, 0);
});
