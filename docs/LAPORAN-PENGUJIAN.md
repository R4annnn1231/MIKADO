# Laporan pengujian (apa adanya)

## Sudah diuji otomatis (di lingkungan pengembangan, tanpa Supabase nyata)
| Uji | Hasil |
|---|---|
| `tests/gizi.test.js`: batas kategori Permenkes, usia bulan penuh, koreksi 0,7 cm, pembulatan 0,5 cm, tren, di luar rentang | 26/26 lulus |
| Tabel standar diuji konsistensi terhadap PDF Permenkes (jumlah baris, urutan −3..+3 SD, koreksi 2 cacat PDF) | lulus |
| `tests/ui_smoke.py` (Chromium + Supabase tiruan): login-guard, dashboard, tambah/ubah/hapus pengukuran, status gizi, identitas (NIK 16 digit), riwayat, perkembangan, audit + filter tanggal, profil, tampilan ortu, ponsel 390 px tanpa scroll horizontal | 23/23 lulus, tanpa galat JS |

Satu uji gagal ditemukan dan diperbaiki: ekspektasi uji IMT/U (+1 SD usia 61 bln) tertulis 16,7, padahal Tabel 15 Permenkes = 16,6 (diverifikasi pada PDF). Mesin benar, uji yang diperbaiki.
Dua bug aplikasi ditemukan lewat uji UI dan diperbaiki (fungsi `usiaBulan` tidak terpasang pada objek mesin gizi; gaya `hidden` tertimpa CSS tombol).

## BELUM diuji (wajib Anda jalankan; lihat `docs/SUPABASE.md` bagian 6)
- Koneksi nyata ke Supabase, pendaftaran/masuk, trigger pendaftaran orang tua.
- **RLS** (isolasi data antar orang tua) — kebijakan sudah ditulis tetapi belum dijalankan terhadap Postgres nyata.
- Edge Functions (Gemini, SMTP, API Dinkes) dan pembatasan harian.
- Pembukaan situs di GitHub Pages sebenarnya; grafik Chart.js (di uji hanya konfigurasinya, pustaka tidak termuat tanpa internet).
- iOS/Android fisik (hanya diuji ukuran layar ponsel di Chromium).

## Belum lengkap / keputusan tertunda
- **Rekomendasi menu gizi**: menu lama tidak dibawa karena tidak bersumber. Tabel dimulai kosong; admin menambah menu dengan kolom *sumber* wajib. Sumber yang teridentifikasi: Pedoman PMBA Kemenkes 2020 (6–23 bln), Juknis PMT Lokal Kemenkes 2025 (6–59 bln), Permenkes 41/2014 Gizi Seimbang (5–12 th). Isi menu belum disusun dan perlu ditinjau tenaga gizi.
- **Perkembangan 6–12 tahun**: daftar tugas masih 0–6 tahun (sama seperti aplikasi lama); belum ada sumber resmi yang diverifikasi untuk usia di atas itu.
- Model Gemini `gemini-3.1-flash-lite` diambil dari aplikasi lama dan belum diverifikasi; ubah lewat secret `GEMINI_MODEL` bila perlu.
- Penghitungan tren N/T mengikuti aturan yang diusulkan dan disetujui; perlu tinjauan tenaga kesehatan.

## Perubahan perilaku dibanding aplikasi lama
Rumus status gizi diganti standar Permenkes; usia dihitung otomatis dari tanggal lahir; dashboard menghitung per anak (pengukuran terakhir), bukan per baris; kolom baru `posisi_ukur`, `tinggi_terkoreksi`, `tren`, `sumber`, `dicatat_pada`; opsi ASI "Proses" kini valid di skema; login memakai email.
