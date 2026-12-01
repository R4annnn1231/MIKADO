# MIKAdO — Manajemen Informasi Kesehatan Anak dan Orangtua

KMS (Kartu Menuju Sehat) online yang merujuk pada KKA (Kartu Kembang Anak), untuk anak usia 0–60 bulan dan 5–12 tahun (hingga 12 tahun 11 bulan). Pengguna: **admin** dan **orang tua**.

Situs statis (HTML/CSS/JavaScript) untuk **GitHub Pages**. Database dan autentikasi: **Supabase**. Fungsi yang butuh server (Asisten AI, email bantuan, API Dinkes) berjalan sebagai **Supabase Edge Functions**.

## Struktur
| Path | Isi |
|---|---|
| `index.html` | Masuk dan daftar orang tua |
| `dashboard/identitas/pengukuran/gizi/riwayat/perkembangan/audit/profil.html` | Halaman aplikasi |
| `assets/css/mikado.css` | Stylesheet bersama (token desain di `:root`) |
| `assets/js/` | `app.js` (modul bersama), `gizi.js` (mesin status gizi), `config.js`, `pages/*` |
| `assets/data/gizi_standar_permenkes_2_2020.json` | Tabel standar Permenkes No. 2/2020 (sudah divalidasi) |
| `supabase/migrations/` | `001` skema + RLS (wajib), `002` satu data contoh (opsional) |
| `supabase/functions/` | `ai-chat`, `send-support-email`, `dinkes-rekam-medis` |
| `tests/` | `gizi.test.js` (Node), `ui_smoke.py` (Playwright + Supabase tiruan) |
| `docs/` | Panduan Supabase, GitHub Pages, laporan pengujian |

## Mulai cepat
1. Ikuti `docs/SUPABASE.md` (jalankan SQL, buat admin, isi Publishable Key di `assets/js/config.js`).
2. Ikuti `docs/GITHUB-PAGES.md` untuk mengunggah dan membuka situs.
3. Deploy Edge Functions (bagian terakhir `docs/SUPABASE.md`).

## Keamanan
- Frontend hanya memakai **Publishable Key**. Akses data dibatasi **Row Level Security**: admin melihat dan mengelola semua data; orang tua hanya membaca data anaknya.
- **Jangan** menaruh Secret Key / `service_role` / kunci API di repository. Gunakan `supabase secrets`.
- Kredensial lama (password TiDB, Flask secret key, kunci API Dinkes) pernah tersimpan di riwayat Git publik: anggap bocor dan jangan dipakai lagi.

## Menjalankan uji
```
node tests/gizi.test.js          # 26 pernyataan uji perhitungan gizi
python3 tests/ui_smoke.py        # uji antarmuka (butuh playwright)
```
