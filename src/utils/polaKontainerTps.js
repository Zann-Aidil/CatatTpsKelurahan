const KAMUS_KONTAINER = {
  'ARM-10': {
    kode_jenis: 'ARM-10',
    nama_jenis: 'Kontainer Armroll Baja 10 m3',
    kapasitas_maks_liter: 10000,
    kategori_sampah: 'Campuran Pemukiman dan Pasar',
    armada_penjemput: 'Truk Armroll Hidrolik',
  },
  'ORG-06': {
    kode_jenis: 'ORG-06',
    nama_jenis: 'Bak Terpilah Organik 6 m3',
    kapasitas_maks_liter: 6000,
    kategori_sampah: 'Organik Basah dan Ranting',
    armada_penjemput: 'Dump Truck Kompos',
  },
  'B3-KCL': {
    kode_jenis: 'B3-KCL',
    nama_jenis: 'Wadah Tertutup B3 Rumah Tangga',
    kapasitas_maks_liter: 500,
    kategori_sampah: 'B3 Rumah Tangga (Baterai, Lampu, Kaleng Kimia)',
    armada_penjemput: 'Mobil Box Pengangkut B3',
  },
};

function terjemahkanKodeKontainer(kodeJenis) {
  const kunci = String(kodeJenis || '').trim().toUpperCase();
  if (KAMUS_KONTAINER[kunci]) {
    return { ...KAMUS_KONTAINER[kunci] };
  }
  return {
    kode_jenis: kunci || 'UMM-04',
    nama_jenis: 'Bak Sampah Lingkungan Standar',
    kapasitas_maks_liter: 4000,
    kategori_sampah: 'Sampah Umum',
    armada_penjemput: 'Truk Bak Terbuka',
  };
}

function tentukanStatusAmbang(persenIsi) {
  if (persenIsi >= 85) {
    return 'Penuh Kritis';
  }
  if (persenIsi >= 70) {
    return 'Siap Angkut';
  }
  return 'Normal';
}

function hitungPersenIsi(volumeTerisiLiter, kapasitasMaksLiter) {
  const volume = Number(volumeTerisiLiter);
  const kapasitas = Number(kapasitasMaksLiter);
  if (!Number.isFinite(volume) || volume <= 0 || !Number.isFinite(kapasitas) || kapasitas <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((volume / kapasitas) * 100));
}

function perkayaDataKontainer(baris) {
  const infoJenis = terjemahkanKodeKontainer(baris.kode_jenis);
  const volumeTerisi = Math.max(0, Number(baris.volume_terisi_liter) || 0);
  const persenIsi = hitungPersenIsi(volumeTerisi, infoJenis.kapasitas_maks_liter);
  const sisaLiter = Math.max(0, infoJenis.kapasitas_maks_liter - volumeTerisi);

  return {
    ...baris,
    volume_terisi_liter: volumeTerisi,
    nama_jenis: infoJenis.nama_jenis,
    kapasitas_maks_liter: infoJenis.kapasitas_maks_liter,
    kategori_sampah: infoJenis.kategori_sampah,
    armada_penjemput: infoJenis.armada_penjemput,
    persen_isi: persenIsi,
    sisa_kapasitas_liter: sisaLiter,
    status_ambang: tentukanStatusAmbang(persenIsi),
  };
}

function daftarKodeKontainerResmi() {
  return Object.values(KAMUS_KONTAINER).map((item) => ({ ...item }));
}

module.exports = {
  terjemahkanKodeKontainer,
  tentukanStatusAmbang,
  hitungPersenIsi,
  perkayaDataKontainer,
  daftarKodeKontainerResmi,
};
