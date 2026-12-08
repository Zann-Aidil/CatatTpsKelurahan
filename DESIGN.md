# Arah Desain Antarmuka: Catat TPS Kelurahan

Dial: ENERGY 2 / RHYTHM 2 / MOTION 1

## Pembacaan Produk (Design Read)
Aplikasi ini digunakan oleh petugas kebersihan kelurahan dan operator truk armroll untuk memantau tingkat kepenuhan kontainer TPS secara cepat dan mencatat laporan pengosongan harian. Tampilan dibuat menyerupai papan kendali operasional yang tegas agar kontainer berstatus Penuh Kritis segera menonjol di atas daftar lainnya.

## Alasan Keputusan Visual (Satu Baris per Keputusan)
- Latar abu batu muda (`#F4F6F8`) dan panel putih (`#FFFFFF`) memisahkan tiap kartu kontainer sehingga batang pengukur kapasitas mudah dibaca.
- Warna inti biru bensin tua (`#0F4C5C`) menjadi warna bilah kepala, tombol simpan utama, dan garis batang pengukur normal dengan kontras di atas 8:1 terhadap teks putih.
- Warna aksen merah marun (`#9F1239` di atas `#FFF1F2`) dipusatkan pada metrik Penuh Kritis, batang kapasitas di atas 85%, tombol hapus, dan cincin fokus papan ketik, sedangkan kuning hangat (`#92400E` di atas `#FEF3C7`) menandai status Siap Angkut.
- Setiap kartu kontainer menggabungkan persentase angka `tabular-nums`, batang kapasitas horizontal, dan teks status eksplisit sehingga informasi ambang angkut tetap jelas tanpa warna saja.
- Sandi kontainer (`TPS-HRJ-01`, `ARM-10`) memakai huruf monospace agar kode lapangan cepat dicocokkan dengan stiker fisik pada bak truk.
- Komposisi mengikuti `RHYTHM 2`: tiga metrik di bagian atas mendahului kisi kartu kontainer dua kolom, dua formulir operasional berdampingan, dan tabel riwayat pengosongan di bagian bawah.
- Gerak dibatasi pada `MOTION 1` dengan peralihan sorot tombol tanpa animasi mengambang.
