# Referensi, Validasi, dan Keputusan

## Sumber
| Kebutuhan | Sumber |
|---|---|
| Status gizi 0–60 bulan (BB/U, PB/U, TB/U, BB/PB, BB/TB, IMT/U) dan IMT/U 5–18 tahun, tren berat | Permenkes RI No. 2 Tahun 2020 tentang Standar Antropometri Anak (Tabel 1–23) |
| TB/U usia 61–155 bulan | WHO Reference 2007, Height-for-age 5–19 tahun, simplified field tables (z-scores). Bukan bagian Permenkes. |
| Rekomendasi makanan tambahan balita 6–59 bulan, contoh menu | Kepdirjen Kesprimkom No. HK.02.02/B/576/2025, Juknis PMT Berbahan Pangan Lokal (Lampiran 3, hlm. 98) |
| Alat skrining perkembangan hanya sampai 6 tahun; CKG Sekolah untuk usia sekolah | Kepmenkes HK.01.07/MENKES/84/2026; HK.01.07/MENKES/770/2025 |
| Jadwal pemantauan perkembangan (3 bulan untuk 0–12 bln, 6 bulan untuk 12–72 bln) | Permenkes No. 25 Tahun 2014 |

## Validasi tabel standar
Tabel diurai otomatis dari PDF resmi (bukan diketik ulang), lalu diuji: jumlah baris sesuai rentang resmi, kunci berurutan tanpa celah, nilai −3 SD sampai +3 SD selalu naik, kolom tidak turun antarbaris. TB/U perempuan WHO juga dicocokkan dengan file persentil WHO (median identik di 95 baris).
**Dua cacat pada PDF Permenkes dikoreksi dan tercatat di dalam berkas JSON:**
1. Tabel 12 (BB/TB perempuan), baris 69,5 cm, nilai −3 SD tercetak "6." → dikoreksi **6,3** berdasarkan tabel WHO (enam nilai lain pada baris itu identik).
2. Tabel 23, interval "13-97 bulan" → "13-19 bulan" (salah ketik; tidak dipakai untuk status gizi).

## Keputusan desain (atas persetujuan pemilik)
- Label status lama dipertahankan agar mudah dipahami orang tua; hanya "Gizi Lebih", "Obesitas", dan "Tinggi" yang ditambahkan karena tidak ada padanannya.
- Usia dihitung otomatis (bulan penuh). Posisi ukur otomatis dengan koreksi 0,7 cm sesuai Permenkes.
- Tinggi dibulatkan ke baris tabel terdekat (kelipatan 0,5 cm) dan ditampilkan sebagai "tinggi acuan". Ukuran di luar rentang tabel ditampilkan "Tidak dihitung", tidak ditebak.
- Tren **T** jika berat tidak naik, atau (usia 0–24 bulan, interval 3/4/6 bulan) kenaikan di bawah tabel Permenkes, atau berat turun ke bawah −2 SD.
- Usia 5–12 tahun: IMT/U dari Permenkes, TB/U dari WHO 2007 (diberi label sumber).
- Rekomendasi makanan tambahan mengikuti alur Juknis: gizi buruk dirujuk (tanpa PMT), gizi kurang 56 hari, berat badan kurang 28 hari, berat tidak naik 14 hari, risiko lebih tanpa PMT (konfirmasi Puskesmas). Di luar 6–59 bulan tidak ada menu karena tidak ada sumber.
- Login memakai email (Supabase Auth). Hash password lama tidak bisa dipindahkan, jadi database dimulai kosong.
- Pesan ke tim support disimpan di tabel Supabase karena Edge Functions tidak mengizinkan koneksi keluar ke port 25 dan 587 (SMTP Gmail lama).

## Perubahan dari aplikasi lama (perbaikan)
Statistik dashboard per anak (bukan per baris pengukuran); tren dihitung ulang saat data diubah; tanggal catat riwayat benar-benar tersimpan; opsi ASI "Masih proses" kini diterima database; tombol Hapus riwayat berfungsi; rute edit anak dilengkapi (admin saja); status dihitung ulang otomatis; chat AI tidak lagi rentan XSS; tidak ada stack trace ke pengguna; kontak placeholder diganti Instagram @hmpsmikes dan @d4_rekam_medis.

## Hal yang belum terverifikasi
- 29 tugas perkembangan berasal dari aplikasi lama dan **belum dicocokkan** dengan Buku KIA/KPSP. Mohon ditinjau tenaga kesehatan.
- Nama 14 menu disalin dari hasil ekstraksi teks PDF; cocokkan dengan Lampiran 3 hlm. 98 dokumen sumber.
- Nama model Gemini bawaan berasal dari aplikasi lama.
- Tidak ada ceklis perkembangan resmi untuk usia 6–12 tahun yang ditemukan, sehingga tidak dibuat.
