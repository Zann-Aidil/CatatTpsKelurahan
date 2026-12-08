document.addEventListener('DOMContentLoaded', () => {
  const wadahKontainer = document.getElementById('wadah-kontainer');
  const wadahRiwayat = document.getElementById('wadah-riwayat');
  const pemberitahuan = document.getElementById('pemberitahuan');
  const filterAmbang = document.getElementById('filter-ambang');
  const pilihKontainerAngkut = document.getElementById('pilih-kontainer-angkut');
  const formAngkut = document.getElementById('formulir-angkut');
  const formKontainer = document.getElementById('formulir-kontainer');

  const angkaTotal = document.getElementById('angka-total-kontainer');
  const angkaKritis = document.getElementById('angka-kritis');
  const angkaSiap = document.getElementById('angka-siap');
  const labelMode = document.getElementById('mode-penyimpanan');

  function tampilkanPesan(teks, jenis = 'sukses') {
    pemberitahuan.textContent = teks;
    pemberitahuan.className = `pesan-banner ${jenis === 'galat' ? 'banner-galat' : 'banner-sukses'}`;
  }

  function formatAngka(nilai) {
    return new Intl.NumberFormat('id-ID').format(Number(nilai) || 0);
  }

  function buatElemen(tag, kelas, teks) {
    const el = document.createElement(tag);
    if (kelas) el.className = kelas;
    if (teks !== undefined) el.textContent = teks;
    return el;
  }

  function kelasAmbang(status) {
    if (status === 'Penuh Kritis') return 'ambang-kritis';
    if (status === 'Siap Angkut') return 'ambang-siap';
    return 'ambang-normal';
  }

  function renderKontainer(daftar) {
    wadahKontainer.innerHTML = '';

    if (!daftar.length) {
      const kosong = buatElemen('p', 'keadaan-kosong', 'Tidak ada kontainer TPS yang sesuai dengan filter ambang saat ini.');
      wadahKontainer.appendChild(kosong);
      return;
    }

    daftar.forEach((item) => {
      const kartu = buatElemen('article', 'kartu-kontainer');

      const barisAtas = buatElemen('div', 'baris-atas-kontainer');
      barisAtas.appendChild(buatElemen('span', 'kode-unit', `${item.kode_kontainer} (${item.kode_jenis})`));
      barisAtas.appendChild(buatElemen('span', `lencana-ambang ${kelasAmbang(item.status_ambang)}`, item.status_ambang));
      kartu.appendChild(barisAtas);

      kartu.appendChild(buatElemen('p', 'lokasi-kontainer', item.lokasi_tps));
      kartu.appendChild(buatElemen('p', 'jenis-kontainer', `${item.nama_jenis} | Armada: ${item.armada_penjemput}`));

      const batang = buatElemen('div', 'batang-kapasitas');
      const isi = buatElemen('div', 'isi-kapasitas');
      if (item.status_ambang === 'Penuh Kritis') isi.classList.add('isi-kritis');
      if (item.status_ambang === 'Siap Angkut') isi.classList.add('isi-siap');
      isi.style.width = `${item.persen_isi}%`;
      batang.appendChild(isi);
      kartu.appendChild(batang);

      const rincian = buatElemen('div', 'rincian-volume');
      rincian.appendChild(
        buatElemen('span', '', `${formatAngka(item.volume_terisi_liter)} / ${formatAngka(item.kapasitas_maks_liter)} L`)
      );
      rincian.appendChild(buatElemen('strong', '', `${item.persen_isi}% terisi`));
      kartu.appendChild(rincian);

      const catatan = item.catatan_petugas || 'Belum ada catatan lapangan.';
      kartu.appendChild(buatElemen('p', 'catatan-kecil', catatan));

      const aksi = buatElemen('div', 'aksi-kontainer');
      const inputId = `vol-${item.id}`;
      const labelVol = buatElemen('label', '', 'Isi (L)');
      labelVol.setAttribute('for', inputId);

      const inputVol = document.createElement('input');
      inputVol.id = inputId;
      inputVol.type = 'number';
      inputVol.min = '0';
      inputVol.max = String(item.kapasitas_maks_liter);
      inputVol.value = String(item.volume_terisi_liter);

      const btnSimpanVol = buatElemen('button', 'tombol-kecil', 'Perbarui Isi');
      btnSimpanVol.type = 'button';
      btnSimpanVol.addEventListener('click', async () => {
        try {
          const resp = await fetch(`/api/kontainer/${item.id}/isi`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ volume_terisi_liter: Number(inputVol.value) }),
          });
          const body = await resp.json();
          if (!resp.ok) {
            tampilkanPesan(body.galat || 'Gagal memperbarui volume.', 'galat');
            return;
          }
          tampilkanPesan(`Volume ${item.kode_kontainer} diperbarui menjadi ${body.data.persen_isi}%.`);
          await muatSemuaData();
        } catch {
          tampilkanPesan('Gangguan jaringan saat memperbarui volume kontainer.', 'galat');
        }
      });

      const btnHapus = buatElemen('button', 'tombol-hapus', 'Hapus');
      btnHapus.type = 'button';
      btnHapus.addEventListener('click', async () => {
        if (!window.confirm(`Hapus kontainer ${item.kode_kontainer} beserta riwayat pengangkutannya?`)) {
          return;
        }
        try {
          const resp = await fetch(`/api/kontainer/${item.id}`, { method: 'DELETE' });
          if (!resp.ok) {
            tampilkanPesan('Gagal menghapus kontainer.', 'galat');
            return;
          }
          tampilkanPesan(`Unit ${item.kode_kontainer} dihapus.`);
          await muatSemuaData();
        } catch {
          tampilkanPesan('Gangguan jaringan saat menghapus kontainer.', 'galat');
        }
      });

      aksi.appendChild(labelVol);
      aksi.appendChild(inputVol);
      aksi.appendChild(btnSimpanVol);
      aksi.appendChild(btnHapus);
      kartu.appendChild(aksi);

      wadahKontainer.appendChild(kartu);
    });
  }

  function perbaruiOpsiAngkut(semuaKontainer) {
    const pilihanSebelumnya = pilihKontainerAngkut.value;
    pilihKontainerAngkut.innerHTML = '<option value="">Pilih kontainer TPS</option>';
    semuaKontainer.forEach((item) => {
      const opt = document.createElement('option');
      opt.value = String(item.id);
      opt.textContent = `${item.kode_kontainer} (${item.persen_isi}% / ${formatAngka(item.volume_terisi_liter)} L) - ${item.lokasi_tps}`;
      pilihKontainerAngkut.appendChild(opt);
    });
    if (pilihanSebelumnya) {
      pilihKontainerAngkut.value = pilihanSebelumnya;
    }
  }

  function renderRiwayat(daftar) {
    wadahRiwayat.innerHTML = '';

    if (!daftar.length) {
      wadahRiwayat.appendChild(
        buatElemen('p', 'keadaan-kosong', 'Belum ada laporan pengosongan truk armroll yang tercatat.')
      );
      return;
    }

    const pembungkus = buatElemen('div', 'pembungkus-tabel');
    const tabel = document.createElement('table');
    tabel.innerHTML = `
      <thead>
        <tr>
          <th scope="col">Waktu</th>
          <th scope="col">Kontainer</th>
          <th scope="col">Plat Truk & Sopir</th>
          <th scope="col">Volume Diangkut</th>
          <th scope="col">Keterangan</th>
          <th scope="col">Tindakan</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;
    const tbody = tabel.querySelector('tbody');

    daftar.forEach((lap) => {
      const tr = document.createElement('tr');
      const selWaktu = buatElemen('td', '', String(lap.waktu_pengosongan));
      const selUnit = buatElemen('td', '', `${lap.kode_kontainer || '-'} (${lap.lokasi_tps || '-'})`);
      const selTruk = buatElemen('td', '', `${lap.plat_truk} (${lap.nama_sopir})`);
      const selVol = buatElemen('td', '', `${formatAngka(lap.volume_diangkut_liter)} L`);
      const selKet = buatElemen('td', '', lap.keterangan || '-');
      const selAksi = document.createElement('td');

      const btnHapus = buatElemen('button', 'tombol-hapus', 'Hapus');
      btnHapus.type = 'button';
      btnHapus.addEventListener('click', async () => {
        try {
          const resp = await fetch(`/api/pengosongan/${lap.id}`, { method: 'DELETE' });
          if (!resp.ok) {
            tampilkanPesan('Gagal menghapus laporan pengosongan.', 'galat');
            return;
          }
          tampilkanPesan('Satu baris riwayat pengosongan dihapus.');
          await muatSemuaData();
        } catch {
          tampilkanPesan('Gangguan jaringan saat menghapus riwayat.', 'galat');
        }
      });

      selAksi.appendChild(btnHapus);
      tr.append(selWaktu, selUnit, selTruk, selVol, selKet, selAksi);
      tbody.appendChild(tr);
    });

    pembungkus.appendChild(tabel);
    wadahRiwayat.appendChild(pembungkus);
  }

  async function muatSemuaData() {
    const ambang = filterAmbang.value;
    try {
      const [respSemua, respSaring, respRiwayat] = await Promise.all([
        fetch('/api/kontainer'),
        fetch(`/api/kontainer${ambang ? `?status=${encodeURIComponent(ambang)}` : ''}`),
        fetch('/api/pengosongan'),
      ]);

      if (!respSemua.ok || !respSaring.ok || !respRiwayat.ok) {
        throw new Error('Server mengembalikan status galat.');
      }

      const dataSemua = await respSemua.json();
      const dataSaring = await respSaring.json();
      const dataRiwayat = await respRiwayat.json();

      const semua = dataSemua.data || [];
      angkaTotal.textContent = String(semua.length);
      angkaKritis.textContent = String(semua.filter((x) => x.status_ambang === 'Penuh Kritis').length);
      angkaSiap.textContent = String(semua.filter((x) => x.status_ambang === 'Siap Angkut').length);
      labelMode.textContent =
        dataSemua.mode_penyimpanan === 'mysql'
          ? 'Terhubung ke database MySQL'
          : 'Berjalan pada mode memori lokal (MySQL offline)';

      perbaruiOpsiAngkut(semua);
      renderKontainer(dataSaring.data || []);
      renderRiwayat(dataRiwayat.data || []);
    } catch {
      wadahKontainer.innerHTML = '';
      wadahKontainer.appendChild(
        buatElemen('p', 'keadaan-galat', 'Gagal memuat data TPS dari server Express. Periksa apakah layanan API berjalan.')
      );
      wadahRiwayat.innerHTML = '';
      wadahRiwayat.appendChild(
        buatElemen('p', 'keadaan-galat', 'Riwayat pengosongan tidak dapat dimuat.')
      );
    }
  }

  filterAmbang.addEventListener('change', muatSemuaData);

  formAngkut.addEventListener('submit', async (event) => {
    event.preventDefault();
    const id = pilihKontainerAngkut.value;
    if (!id) {
      tampilkanPesan('Pilih kontainer TPS terlebih dahulu.', 'galat');
      return;
    }

    try {
      const resp = await fetch(`/api/kontainer/${id}/kosongkan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plat_truk: document.getElementById('plat-truk').value,
          nama_sopir: document.getElementById('nama-sopir').value,
          keterangan: document.getElementById('keterangan-angkut').value,
        }),
      });
      const body = await resp.json();
      if (!resp.ok) {
        tampilkanPesan(body.galat || 'Gagal mencatat pengosongan.', 'galat');
        return;
      }
      formAngkut.reset();
      tampilkanPesan(`Pengosongan ${body.kontainer.kode_kontainer} tercatat. Kapasitas kembali ke 0%.`);
      await muatSemuaData();
    } catch {
      tampilkanPesan('Gangguan jaringan saat mengirim laporan pengosongan.', 'galat');
    }
  });

  formKontainer.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const resp = await fetch('/api/kontainer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kode_kontainer: document.getElementById('kode-kontainer').value,
          kode_jenis: document.getElementById('kode-jenis').value,
          lokasi_tps: document.getElementById('lokasi-tps').value,
          volume_terisi_liter: Number(document.getElementById('volume-awal').value),
          catatan_petugas: document.getElementById('catatan-petugas').value,
        }),
      });
      const body = await resp.json();
      if (!resp.ok) {
        tampilkanPesan(body.galat || 'Gagal mendaftarkan kontainer baru.', 'galat');
        return;
      }
      formKontainer.reset();
      tampilkanPesan(`Kontainer ${body.data.kode_kontainer} berhasil didaftarkan.`);
      await muatSemuaData();
    } catch {
      tampilkanPesan('Gangguan jaringan saat mendaftarkan kontainer.', 'galat');
    }
  });

  muatSemuaData();
});
