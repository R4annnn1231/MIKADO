# Panduan Supabase

## 1. Skema dan RLS
Supabase Dashboard → **SQL Editor** → tempel isi `supabase/migrations/001_mikado_schema.sql` → **Run**.
(Opsional) jalankan `002_data_contoh_opsional.sql` untuk satu anak contoh berlabel DUMMY.

## 2. Autentikasi
Authentication → Providers → Email aktif. Login memakai **email** + kata sandi.
- Authentication → URL Configuration: **Site URL** = `https://R4annnn1231.github.io/MIKADO/` (sesuaikan), tambahkan URL yang sama ke **Redirect URLs**.
- Jika "Confirm email" aktif, orang tua harus membuka email konfirmasi sebelum masuk.

## 3. Admin pertama
Buat akun di Authentication → Users → **Add user** (email + kata sandi); jika sudah dibuat sebelum menjalankan SQL, tidak perlu dibuat ulang.
Lalu jalankan di SQL Editor (ganti `EMAIL_ADMIN`). Perintah ini aman dijalankan baik akun dibuat sebelum maupun sesudah skema:
```sql
insert into profiles(id, username, role)
select id, split_part(email,'@',1), 'admin' from auth.users where email='EMAIL_ADMIN'
on conflict (id) do update set role='admin';
```
Peran tidak dapat diubah oleh pengguna biasa (dijaga kebijakan RLS).

## 4. Publishable Key
Project Settings → API Keys → **Publishable key** (`sb_publishable_…`) sudah terisi di `assets/js/config.js` (`SUPABASE_KEY`). Jangan pernah memakai Secret key di sana.

## 5. Edge Functions (Asisten AI, email bantuan, API Dinkes)
Butuh Supabase CLI. Dari akar proyek:
```
supabase login
supabase link --project-ref yxlncoczgqqdwfcuiwcs
cp .env.example .env     # isi nilai secret
supabase secrets set --env-file .env
supabase functions deploy ai-chat
supabase functions deploy send-support-email
supabase functions deploy dinkes-rekam-medis --no-verify-jwt
```
API Dinkes: `GET https://yxlncoczgqqdwfcuiwcs.supabase.co/functions/v1/dinkes-rekam-medis?nik=<16 digit>` dengan header `X-API-KEY`.
Asisten AI dibatasi `AI_BATAS_HARIAN` pesan per pengguna per hari.

## 6. Uji langsung (wajib sebelum dipakai)
- [ ] Daftar sebagai orang tua → akun dan anak terbentuk; ortu hanya melihat anaknya.
- [ ] Masuk sebagai admin → bisa tambah anak, pengukuran, riwayat, perkembangan.
- [ ] Ortu A **tidak** bisa membuka data anak ortu B (coba lewat URL `?cari=`).
- [ ] Ortu tidak bisa menambah/ubah/hapus pengukuran (coba lewat konsol: harus ditolak RLS).
- [ ] Tanpa login, `https://…supabase.co/rest/v1/anak` dengan Publishable Key mengembalikan kosong/ditolak.
- [ ] Asisten AI, email bantuan, dan API Dinkes berfungsi setelah secret diisi.
