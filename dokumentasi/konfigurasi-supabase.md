# Konfigurasi Supabase

Project URL: `https://yxlncoczgqqdwfcuiwcs.supabase.co`

## 1. Jalankan SQL (SQL Editor, berurutan)
| Berkas | Fungsi | Catatan |
|---|---|---|
| `000_pasang_semua_dari_nol.sql` | Gabungan 001+002+004+005 untuk database **kosong** | Cara tercepat dan paling aman dari salah urutan. Jangan dipakai jika tabel sudah ada |
| `000_cek_status.sql` | Memeriksa kondisi database (hanya membaca) | Jalankan kapan saja, terutama sebelum memutuskan langkah |
| `000_reset_bersih.sql` | Menghapus semua tabel aplikasi | **Berbahaya**: hapus semua data. Hanya jika belum ada data penting |
| `001_mikado_schema.sql` | Tabel, relasi, trigger pendaftaran, RLS | Wajib, pertama |
| `002_rekomendasi_gizi_seed.sql` | 14 contoh menu bersumber | Wajib untuk halaman Status Gizi |
| `003_patch_skema.sql` | Patch untuk database yang dibuat dari 001 versi lama | Aman dijalankan ulang; boleh dilewati pada database baru |
| `004_ai_pemakaian.sql` | Pembatas pemakaian Asisten AI | Hanya jika memakai Asisten AI |
| `005_pesan_dukungan.sql` | Pesan ke tim support | Wajib agar tombol "Kirim pesan" dan halaman Pesan Dukungan berfungsi |
| `006_data_dummy.sql` | 1 anak contoh berlabel DUMMY | Opsional; hapus sebelum dipakai sungguhan |

Jika ada galat, jalankan ulang satu berkas saja lalu kirim pesan galatnya. Jangan melewati urutan.

## 2. Authentication
1. **Authentication → Providers → Email**: aktifkan. Konfirmasi email boleh aktif atau tidak. Halaman daftar menangani keduanya.
2. **Authentication → URL Configuration**: isi **Site URL** dengan alamat GitHub Pages Anda (bentuk umumnya `https://<username>.github.io/<repo>/`; cek alamat sebenarnya di Settings → Pages). Tautan konfirmasi email memakai alamat ini.
3. Disarankan mengatur panjang password minimum 8 karakter agar sama dengan aturan aplikasi.

## 3. Akun admin pertama
1. **Authentication → Users → Add user**: isi email dan password, centang auto-confirm.
2. Di SQL Editor, jadikan admin (ganti emailnya):
   ```sql
   update profiles set role='admin' where id=(select id from auth.users where email='EMAIL_ADMIN');
   ```
Peran admin tidak bisa diberikan dari aplikasi. Hanya lewat SQL ini.

## 4. Kunci API
Isi `js/config.js` dengan **Publishable Key** (awalan `sb_publishable_`). Kunci ini aman di repository publik **karena RLS aktif**.
**Jangan** menaruh Secret Key atau `service_role` di repository, `config.js`, atau halaman apa pun.

## 5. Edge Functions (opsional)
**Cara termudah tanpa CLI:** fungsi dapat dipasang lewat konektor Supabase (sudah dilakukan untuk proyek ini: `ai-chat` dan `api-dinkes` berstatus ACTIVE). Yang tetap harus Anda isi sendiri adalah **secret**: Dashboard → Edge Functions → Secrets (atau Project Settings → Edge Functions), tambahkan `GEMINI_API_KEY` dan `DINKES_API_KEY` (opsional `GEMINI_MODEL`, `AI_BATAS_PER_JAM`). Tanpa secret itu `ai-chat` membalas pesan cadangan dan `api-dinkes` menjawab 500 "API belum dikonfigurasi" (aman).
Cara CLI di bawah tetap berlaku jika Anda lebih suka.

Butuh Supabase CLI.
```
supabase login
supabase link --project-ref yxlncoczgqqdwfcuiwcs
supabase secrets set GEMINI_API_KEY=<kunci Google AI Studio>
supabase secrets set DINKES_API_KEY=<kunci acak min. 16 karakter>     # contoh membuat: openssl rand -hex 24
supabase functions deploy ai-chat
supabase functions deploy api-dinkes
```
- Salin isi `supabase/config.toml.contoh` ke `supabase/config.toml` proyek Anda (verify_jwt = false; pemeriksaan dilakukan di dalam fungsi).
- Cek nama model Gemini di Google AI Studio. Bawaan `gemini-3.1-flash-lite` berasal dari aplikasi lama dan belum diverifikasi. Ganti lewat `supabase secrets set GEMINI_MODEL=<nama>`.
- Setelah `ai-chat` berhasil, ubah `fitur: { ai: true }` di `js/config.js`.
- **API Dinkes** dipanggil: `GET https://<ref>.supabase.co/functions/v1/api-dinkes?nik=<16 digit>` dengan header `X-API-KEY`. Alamat ini **berbeda** dari versi lama. API mengembalikan nama dan NIK anak, jadi bagikan kunci hanya kepada pihak yang berhak dan ganti berkala.
- Docker mungkin diminta oleh CLI saat deploy; lihat panduan CLI Supabase untuk opsi tanpa Docker.

## 6. Hak akses (RLS)
| Tabel | Admin | Orang tua | Tanpa login |
|---|---|---|---|
| `anak` | lihat, tambah, ubah | lihat anaknya | tidak ada |
| `pengukuran`, `status_gizi`, `riwayat_kesehatan`, `pencapaian_perkembangan` | lihat, tambah, ubah, hapus | hanya lihat anaknya | tidak ada |
| `rekomendasi_gizi` | semua | hanya lihat | tidak ada |
| `pesan_dukungan` | semua | kirim (maks. 10/jam), lihat pesannya | tidak ada |
| `profiles` | lihat semua | lihat dan ubah miliknya (peran tidak bisa diubah) | tidak ada |

## 7. Pemecahan masalah
- **Bisa masuk tetapi langsung kembali ke halaman masuk / menu tidak muncul**: akun login tidak punya baris di tabel `profiles` (akun dibuat sebelum trigger pendaftaran terpasang). Periksa: `select count(*) from auth.users u left join profiles p on p.id=u.id where p.id is null;`. Perbaiki untuk akun admin (ganti email): `insert into profiles(id,username,role) select id, split_part(email,'@',1), 'admin' from auth.users where email='EMAIL_ADMIN' on conflict (id) do update set role='admin';`. Untuk akun orang tua yang tidak punya profil, paling mudah hapus akunnya di Authentication > Users lalu daftar ulang.
- **Konsol browser: `TRUE is not defined` di config.js**: nilai boolean harus huruf kecil (`true`/`false`).
- **`ERROR 42P07: relation "profiles" already exists`**: 001 sudah pernah dijalankan. **Jangan jalankan 001 lagi.** Jalankan `000_cek_status.sql` untuk melihat kondisinya. Jika tabel dan fungsi sudah ada, cukup jalankan `003_patch_skema.sql` (aman diulang), lalu `002`, `004`, `005`. Jika kondisinya berantakan dan belum ada data penting, jalankan `000_reset_bersih.sql`, hapus akun uji di Authentication > Users, lalu jalankan 001, 002, 004, 005 dari awal.
- **"Pendaftaran gagal" saat daftar**: NIK bukan 16 digit angka atau sudah terdaftar.
- **Status gizi "Menghitung…"** pada admin: muat ulang halaman Pengukuran; status dihitung ulang otomatis. Jika tetap gagal, pastikan kolom `tren_alasan` ada (`003_patch_skema.sql`).
- **Halaman Pesan Dukungan kosong/galat**: jalankan `005_pesan_dukungan.sql`.
- **Tidak bisa login setelah daftar**: mungkin konfirmasi email aktif; klik tautan di email.
- **Grafik tidak muncul**: butuh koneksi internet untuk memuat Chart.js dari jsDelivr.
