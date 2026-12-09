-- OPSIONAL: 1 data DUMMY untuk mencoba aplikasi. Bukan data anak sungguhan. Jalankan SETELAH 001 dan 002.
-- Status gizi dihitung otomatis saat admin pertama kali membuka pengukuran anak ini (halaman Pengukuran).
-- Cara menghapus: delete from pengukuran where nik_anak='0000000000000001'; delete from anak where nik_anak='0000000000000001';
insert into anak(nik_anak,nama_lengkap,tanggal_lahir,jenis_kelamin,nama_ortu,alamat_lengkap,posyandu_terdaftar,bb_lahir,pb_lahir)
values('0000000000000001','ANAK CONTOH (DATA DUMMY)','2025-06-01','L','ORANG TUA CONTOH (DUMMY)','Alamat contoh','Posyandu Contoh',3.2,50.0)
on conflict (nik_anak) do nothing;
insert into pengukuran(nik_anak,tanggal_pengukuran,usia_bulan,berat_badan,tinggi_badan,posisi_ukur,tinggi_terkoreksi)
select '0000000000000001',d,u,bb,tb,'telentang',tb from (values
 (date '2025-07-01',1,4.2::numeric,54.5::numeric),(date '2025-10-01',4,6.8,63.0),(date '2026-01-01',7,8.1,69.0)) v(d,u,bb,tb)
where not exists (select 1 from pengukuran where nik_anak='0000000000000001');
