-- PERINGATAN: skrip ini MENGHAPUS SEMUA tabel dan data aplikasi MIKAdO (anak, pengukuran, riwayat, pesan, dst.).
-- Pakai HANYA jika belum ada data penting, lalu jalankan ulang 001, 002, 004, 005 (dan 006 opsional). 003 tidak perlu setelah reset.
-- Akun login di Authentication TIDAK ikut terhapus. Hapus akun uji lama di Authentication > Users agar tidak ada akun tanpa profil.
drop trigger if exists on_auth_user_created on auth.users;
drop table if exists pesan_dukungan, ai_pemakaian, pencapaian_perkembangan, riwayat_kesehatan, status_gizi, pengukuran, rekomendasi_gizi, anak, profiles cascade;
drop function if exists handle_new_user();
drop function if exists is_admin();
drop function if exists my_role();
drop function if exists owns_anak(text);
drop sequence if exists no_kms_seq;
