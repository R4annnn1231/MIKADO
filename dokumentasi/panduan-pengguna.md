# Panduan Pengguna

## Orang tua
1. **Daftar**: buka halaman masuk → tab "Daftar orang tua". Isi email, username, password (min. 8 karakter), dan data anak (NIK 16 digit). Akun dan data anak dibuat sekaligus.
2. **Masuk** dengan email dan password.
3. Menu yang bisa dilihat: **Dashboard** (daftar anak), **Identitas**, **Pengukuran** (tabel dan grafik KMS), **Status Gizi** (status per indeks dan rekomendasi), **Riwayat**, **Perkembangan**, **Pusat Audit** (laporan, bisa dicetak), **Profil**.
4. Orang tua hanya melihat data. Pengukuran dicatat oleh petugas (admin).
5. **Profil**: ubah username atau password (password lama wajib), kirim pesan ke tim support.

## Admin
1. Masuk dengan akun admin (dibuat sesuai `konfigurasi-supabase.md`).
2. **Identitas**: cari anak (NIK 16 digit atau No. KMS 6 digit), **Tambah anak**, **Ubah** nama anak dan nama orang tua.
3. **Pengukuran**: cari anak → **Tambah pengukuran**. Usia dihitung otomatis dari tanggal lahir. Posisi ukur terisi otomatis (di bawah 24 bulan telentang, selebihnya berdiri); jika berbeda, tinggi dikoreksi 0,7 cm. Status gizi dan tren dihitung otomatis. **Lihat grafik** untuk grafik KMS.
4. **Riwayat**: tambah catatan imunisasi, vitamin A, ASI eksklusif, dan penyakit/alergi; hapus; **Cetak laporan**.
5. **Perkembangan**: centang tugas yang sudah dikuasai anak, lalu simpan.
6. **Pusat Audit**: laporan lengkap dengan filter tanggal; pilih bagian yang dicetak.
7. **Pesan Dukungan**: baca pesan dari pengguna dan tandai selesai.

## Cara membaca status gizi
Label mengikuti istilah aplikasi sebelumnya (Gizi Buruk, Gizi Kurang, Normal, Risiko Lebih, Gizi Lebih, Obesitas; Sangat Pendek, Stunting (Pendek), Tinggi Normal, Tinggi). Setiap label menunjukkan indeksnya (BB/U, TB/U, BB/TB, IMT/U). Status akhir sebaiknya dinilai dari seluruh indeks oleh tenaga kesehatan. Tren **N** berarti berat badan naik sesuai standar, **T** berarti tidak naik, disertai alasannya.
Rekomendasi makanan tambahan hanya tersedia untuk balita 6–59 bulan. Informasi di aplikasi ini bukan pengganti pemeriksaan tenaga kesehatan.
