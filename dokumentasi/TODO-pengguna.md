# Catatan: hal yang belum dikerjakan pengguna

Disimpan atas permintaan pemilik proyek agar fokus menyelesaikan aplikasi lebih dulu. Status per tanggal serah terima paket.

## Wajib sebelum dipakai
- [x] Database dipasang dan diverifikasi (9 tabel, RLS aktif, 14 menu). Akun admin `adminmikes` sudah dibuatkan profil berperan admin.
- [ ] (lama) **Status:** 001 sudah pernah dijalankan (jangan diulang; galat 42P07). Jalankan `000_cek_status.sql`, lalu `003_patch_skema.sql`, `002`, `005` (004 sudah). Jika berantakan: `000_reset_bersih.sql` lalu mulai dari 001.
- [ ] Jalankan SQL di Supabase berurutan: `001`, `002`, `003` (opsional), `005`, dan `006` jika ingin data dummy. (`004` sudah dilaporkan dijalankan.) Lihat `konfigurasi-supabase.md`.
- [ ] Isi **Publishable Key** di `js/config.js`.
- [ ] Atur Authentication di Supabase (Site URL, konfirmasi email) dan buat **akun admin pertama**.
- [ ] Unggah isi paket ke GitHub dan pastikan GitHub Pages aktif (`deployment-github-pages.md`).
- [ ] Jalankan **daftar periksa uji** (`daftar-periksa-uji.md`) dan laporkan galat yang muncul.

## Edge Functions (opsional; belum dikerjakan)
- [ ] Salin `supabase/config.toml.contoh` ke `supabase/config.toml` proyek.
- [ ] Isi secret `GEMINI_API_KEY` dan `DINKES_API_KEY` di Dashboard → Edge Functions → Secrets.
- [x] `ai-chat` dan `api-dinkes` sudah dideploy lewat konektor (ACTIVE). Tinggal mengisi secret di dashboard.
- [ ] Ubah `fitur: { ai: true }` di `js/config.js`.
- [ ] Verifikasi nama model Gemini di Google AI Studio.
- [ ] Beri tahu pihak Dinkes/Puskesmas bahwa alamat API berubah (jika masih dipakai).

## Keamanan dan kebersihan
- [ ] Hapus database TiDB lama; ganti password TiDB, secret key Flask, dan kunci API lama (pernah tertulis di kode versi sebelumnya dan mungkin ada di riwayat Git publik).
- [ ] Jika repository publik, jangan meng-commit data anak sungguhan.

## Peninjauan isi (disarankan tenaga kesehatan/dosen)
- [ ] 29 tugas perkembangan: cocokkan dengan Buku KIA/KPSP.
- [ ] 14 nama menu: cocokkan dengan Lampiran 3 hlm. 98 Kepdirjen Kesprimkom HK.02.02/B/576/2025.
- [ ] Rekomendasi gizi dan teks Asisten AI.

## Opsional
- [ ] Alamat resmi untuk kop surat cetak (saat ini hanya nama, kepanjangan, dan Instagram).
- [ ] Sumber menu untuk usia di atas 5 tahun dan ceklis perkembangan 6–12 tahun (belum ada sumber resmi yang ditemukan).
- [ ] Notifikasi email untuk pesan dukungan (butuh layanan email berbasis HTTP).

## Rekomendasi keamanan (dari pemeriksaan advisor Supabase)
- [ ] Aktifkan **Leaked Password Protection** (Authentication → Sign In / Providers → Password Security). Catatan: fitur ini mungkin hanya tersedia di paket tertentu.
- [ ] Fungsi `is_admin`, `my_role`, `owns_anak`, `handle_new_user` dapat dipanggil lewat /rest/v1/rpc oleh `anon`. Dampaknya kecil (hasilnya hanya tentang pemanggil sendiri), tetapi disarankan mencabut EXECUTE dari `anon`. Belum dilakukan karena di luar permintaan; minta saya jika ingin.
