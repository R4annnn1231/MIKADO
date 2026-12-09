# Deployment GitHub Pages

> Dokumen ini hanya menjelaskan. Pengaturan Pages dan repository diubah oleh Anda sendiri.

## Struktur yang disiapkan
Isi paket ini dirancang untuk diunggah ke **akar (root)** repository, sehingga `index.html` berada di akar. Berkas `.nojekyll` sudah disertakan agar GitHub tidak memproses ulang berkas dengan Jekyll.

## Berkas apa yang diunggah
Ekstrak `MIKADO-FINAL.zip`, lalu unggah **isi** folder `MIKADO-FINAL` (bukan folder `MIKADO-FINAL` itu sendiri), sehingga `index.html` berada di akar repository.
```
repository (akar)
├─ index.html  dashboard.html  identitas.html  pengukuran.html  gizi.html
├─ riwayat.html  perkembangan.html  audit.html  profil.html  pesan.html      <- WAJIB (halaman)
├─ css/mikado.css                                                              <- WAJIB
├─ js/ (app.js config.js shell.js gizi.js grafik.js tugas.js)                  <- WAJIB
├─ data/gizi_standar_permenkes_2_2020.json                                     <- WAJIB
├─ .nojekyll                                                                   <- WAJIB (berkas tersembunyi, jangan terlewat)
├─ database/  supabase/  tests/  dokumentasi/                                  <- dianjurkan (SQL, fungsi server, uji, panduan)
└─ README.md  .gitignore  .env.example                                         <- dianjurkan
```
Yang **wajib agar situs berjalan**: semua `*.html`, `css/`, `js/`, `data/`, dan `.nojekyll`. Sisanya tidak dipakai browser, tetapi aman diunggah (tidak berisi rahasia) dan berguna sebagai dokumentasi.
**Hapus dari repository berkas aplikasi Flask lama**: `app.py` (berisi kredensial lama yang tertulis langsung), folder `templates/` dan `static/`, `Procfile`, dan `requirements.txt`. Berkas itu tidak dipakai lagi.
**Edit `js/config.js` sebelum atau sesudah mengunggah**: ganti `sb_publishable_ISI_DI_SINI` dengan Publishable Key Anda. Di GitHub bisa lewat ikon pensil (Edit) pada berkas tersebut.
Cara unggah lewat web GitHub: **Add file → Upload files**, seret seluruh isi folder hasil ekstrak (folder ikut terunggah), lalu **Commit changes**. Berkas tersembunyi (`.nojekyll`, `.gitignore`, `.env.example`) kadang tidak ikut terseret; jika terlewat, buat `.nojekyll` lewat **Add file → Create new file** (nama `.nojekyll`, isi kosong).

## Langkah
1. Pastikan `js/config.js` sudah berisi Publishable Key proyek Anda.
2. Unggah (commit) seluruh isi paket ke repository.
3. Di GitHub: **Settings → Pages**. Jika belum diatur: Source "Deploy from a branch", pilih branch utama dan folder **/ (root)**. Jika Pages Anda sudah berjalan, tidak ada yang perlu diubah.
   - Jika Pages Anda memakai folder `/docs`, pindahkan seluruh berkas situs (`*.html`, `css/`, `js/`, `data/`, `.nojekyll`) ke dalam `docs/`.
4. Tunggu beberapa menit, lalu buka alamat Pages Anda. Halaman pertama adalah halaman masuk.
5. Isi **Site URL** di Supabase dengan alamat tersebut (lihat `konfigurasi-supabase.md`).

## Catatan
- Aplikasi tidak butuh server. Semua halaman memakai tautan relatif, sehingga jalan di alamat `https://<user>.github.io/<repo>/`.
- Pustaka luar dimuat dari CDN (Supabase JS, Chart.js, Google Fonts), jadi pengguna butuh koneksi internet.
- Repository publik aman untuk Publishable Key. Tetap **jangan** meng-commit Secret Key, `service_role`, atau data anak sungguhan.
- Render (hosting lama) dan database TiDB tidak dipakai lagi. Hapus database TiDB lama dan ganti kredensial lamanya, karena sempat tertulis di kode versi sebelumnya.
