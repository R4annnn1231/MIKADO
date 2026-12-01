-- OPSIONAL: satu data contoh (DUMMY) agar aplikasi tidak kosong. Bukan data asli.
-- Dibuat tanpa akun orang tua (orangtua_id NULL), hanya terlihat oleh admin.
-- Hapus kapan saja: delete from anak where nik_anak='9999999999999999';
insert into anak(nik_anak,nama_lengkap,tanggal_lahir,jenis_kelamin,nama_ortu,alamat_lengkap,posyandu_terdaftar,bb_lahir,pb_lahir)
values('9999999999999999','Anak Contoh (DATA DUMMY)',(current_date - interval '14 months')::date,'L','Orangtua Contoh','Alamat contoh','Posyandu Contoh',3.1,49.0)
on conflict do nothing;
