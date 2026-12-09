-- HANYA MEMBACA (tidak mengubah apa pun). Jalankan untuk melihat kondisi database MIKAdO saat ini.
-- Kondisi yang diharapkan setelah 001 + 003 (+002, 004, 005):
--  * tabel: profiles, anak, pengukuran, status_gizi, riwayat_kesehatan, pencapaian_perkembangan, rekomendasi_gizi (+ ai_pemakaian, pesan_dukungan)
--  * kolom: status_gizi.tren_alasan, riwayat_kesehatan.tanggal_catat (BUKAN dicatat_pada), pengukuran.posisi_ukur, pengukuran.tinggi_terkoreksi
--  * fungsi: is_admin, my_role, owns_anak, handle_new_user; trigger: on_auth_user_created
--  * policy: setiap tabel aplikasi punya policy (profiles 2, anak 3, pengukuran 2, status_gizi 2, riwayat_kesehatan 2, pencapaian_perkembangan 2, rekomendasi_gizi 2)
select 'tabel' as jenis, table_name::text as nama
  from information_schema.tables
  where table_schema = 'public' and table_name in ('profiles','anak','pengukuran','status_gizi','riwayat_kesehatan','pencapaian_perkembangan','rekomendasi_gizi','ai_pemakaian','pesan_dukungan')
union all
select 'kolom', table_name || '.' || column_name
  from information_schema.columns
  where table_schema = 'public' and (
    (table_name = 'status_gizi' and column_name = 'tren_alasan') or
    (table_name = 'riwayat_kesehatan' and column_name in ('tanggal_catat','dicatat_pada')) or
    (table_name = 'pengukuran' and column_name in ('posisi_ukur','tinggi_terkoreksi')))
union all
select 'fungsi', routine_name::text
  from information_schema.routines
  where routine_schema = 'public' and routine_name in ('is_admin','my_role','owns_anak','handle_new_user')
union all
select 'trigger', tgname::text from pg_trigger where tgname = 'on_auth_user_created' and not tgisinternal
union all
select 'policy', tablename::text || ': ' || count(*)::text
  from pg_policies where schemaname = 'public' group by tablename
order by 1, 2;
