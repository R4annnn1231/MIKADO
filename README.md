# MIK*AdO* — Manajemen Informasi Kesehatan Anak dan Orangtua

Aplikasi KMS (Kartu Menuju Sehat) online untuk memantau pertumbuhan dan perkembangan anak usia **0 bulan sampai 12 tahun 11 bulan**.
Dua peran: **admin** (mencatat dan mengelola data) dan **orang tua** (melihat data anaknya sendiri).

## Arsitektur
- **Frontend statis** (HTML, CSS, JavaScript) di **GitHub Pages**. Tidak ada server Flask.
- **Supabase** sebagai database PostgreSQL, autentikasi (login email), dan keamanan data (Row Level Security).
- **Supabase Edge Functions** (opsional) untuk Asisten AI dan API Dinkes, karena butuh kunci rahasia di sisi server.
- Status gizi dihitung di browser dari tabel standar resmi (`data/gizi_standar_permenkes_2_2020.json`).

## Struktur folder
```
index.html, dashboard.html, identitas.html, pengukuran.html, gizi.html,
riwayat.html, perkembangan.html, audit.html, profil.html, pesan.html   -> halaman aplikasi
css/ js/ data/                                                         -> gaya, skrip, tabel standar gizi
database/                                                              -> SQL Supabase (001-006)
supabase/                                                              -> Edge Functions + contoh config
tests/                                                                 -> uji otomatis (Node.js)
dokumentasi/                                                           -> panduan lengkap
```

## Instalasi cepat
1. Buat proyek Supabase, jalankan SQL di `database/` **berurutan** (lihat `dokumentasi/konfigurasi-supabase.md`).
2. Isi **Publishable Key** di `js/config.js`. Jangan pernah mengisi Secret Key atau `service_role`.
3. Atur Authentication di Supabase dan buat akun admin pertama.
4. Unggah isi folder ini ke repository GitHub dan aktifkan GitHub Pages (`dokumentasi/deployment-github-pages.md`).
5. Jalankan **daftar periksa uji** (`dokumentasi/daftar-periksa-uji.md`) sebelum dipakai pengguna sungguhan.
6. (Opsional) Deploy Edge Functions untuk Asisten AI dan API Dinkes.

## Keamanan singkat
- Seluruh tabel memakai RLS: admin mengelola semua data, orang tua hanya melihat data anaknya sendiri, tanpa login tidak ada akses.
- Peran disimpan di tabel `profiles` dan tidak bisa diubah pengguna. Pendaftaran selalu menjadi peran orang tua.
- Repository ini **tidak berisi** password, Secret Key, `service_role`, kredensial database, atau data anak sungguhan.

## Uji otomatis
```
node tests/gizi.test.js
node tests/ui-logika.test.js
node --experimental-strip-types supabase/functions/_shared/util.test.ts
```
Uji ini hanya mencakup logika. Login, RLS, dan tampilan harus diuji langsung (daftar periksa).

## Sumber standar
Permenkes RI No. 2 Tahun 2020 (Standar Antropometri Anak); WHO Reference 2007 (TB/U usia di atas 5 tahun);
Kepdirjen Kesprimkom HK.02.02/B/576/2025 (rekomendasi makanan tambahan balita). Rincian: `dokumentasi/referensi-dan-keputusan.md`.
